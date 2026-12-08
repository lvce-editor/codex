/* eslint-disable unicorn/consistent-class-member-order */
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type {
  ClaudeRunnerOptions,
  ConfigureOptions,
  MockClaudeData,
  RunSnapshot,
  RunStatus,
  SpawnProcess,
  StartRunOptions,
} from '../ClaudeTypes/ClaudeTypes.ts'
import { JsonLineDecoder } from '../JsonLineDecoder/JsonLineDecoder.ts'
import {
  createStreamState,
  handleClaudeEvent,
  type StreamState,
} from '../StreamJsonParser/StreamJsonParser.ts'

interface Run {
  child: ChildProcessWithoutNullStreams | undefined
  error: string
  readonly id: string
  status: RunStatus
  stderr: string
  stream: StreamState
  version: number
  readonly waiters: Set<() => void>
}

const maximumErrorCharacters = 16_000
const maximumFinishedRuns = 20
const defaultWaitTimeout = 10_000

export const getClaudeArgs = (sessionId?: string): readonly string[] => [
  '-p',
  '--output-format',
  'stream-json',
  '--verbose',
  '--include-partial-messages',
  ...(sessionId ? ['--resume', sessionId] : []),
]

const resolveCwd = (cwd: string | undefined): string | undefined => {
  if (!cwd) {
    return undefined
  }
  const path = cwd.startsWith('file://') ? fileURLToPath(cwd) : cwd
  try {
    return existsSync(path) && statSync(path).isDirectory() ? path : undefined
  } catch {
    return undefined
  }
}

const getSpawnError = (executable: string, error: unknown): string => {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    error.code === 'ENOENT'
  ) {
    return `Could not find the Claude CLI at "${executable}". Install Claude Code or set the claude.path setting.`
  }
  const message = error instanceof Error ? error.message : String(error)
  return `Failed to start the Claude CLI: ${message}`
}

const sourceIsTypeScript = import.meta.url.endsWith('.ts')
const mockClaudePath = fileURLToPath(
  new URL(
    sourceIsTypeScript ? '../../mockClaude.ts' : './mockClaude.js',
    import.meta.url,
  ),
)

export class ClaudeRunner {
  private environment: Readonly<Record<string, string>> = {}
  private executable: string
  private nextRunId = 1
  private prefixArgs: readonly string[] = []
  private readonly runs = new Map<string, Run>()
  private readonly spawnProcess: SpawnProcess

  constructor(options: Readonly<ClaudeRunnerOptions> = {}) {
    this.executable = options.executable || 'claude'
    this.spawnProcess = options.spawn || spawn
  }

  configure({ executable = 'claude' }: Readonly<ConfigureOptions> = {}): void {
    this.stopAll()
    this.executable = executable || 'claude'
    this.prefixArgs = []
    this.environment = {}
  }

  useMockData(data: Readonly<MockClaudeData> = {}): void {
    this.stopAll()
    this.executable = process.execPath
    this.prefixArgs = [
      mockClaudePath,
      Buffer.from(JSON.stringify(data)).toString('base64url'),
    ]
    this.environment = { ELECTRON_RUN_AS_NODE: '1' }
  }

  private snapshot(run: Readonly<Run>): RunSnapshot {
    return {
      error: run.error,
      id: run.id,
      output: run.stream.output,
      sessionId: run.stream.sessionId,
      status: run.status,
      version: run.version,
    }
  }

  private notify(run: Run): void {
    run.version++
    const waiters = [...run.waiters]
    run.waiters.clear()
    for (const waiter of waiters) {
      waiter()
    }
  }

  private finish(run: Run, status: RunStatus, error = ''): void {
    if (run.status !== 'running') {
      return
    }
    run.status = status
    run.error = error
    run.child = undefined
    this.notify(run)
    this.pruneRuns()
  }

  private pruneRuns(): void {
    const finished = this.runs
      .values()
      .filter((run) => run.status !== 'running')
      .toArray()
    const excess = finished.slice(
      0,
      Math.max(0, finished.length - maximumFinishedRuns),
    )
    for (const run of excess) {
      this.runs.delete(run.id)
    }
  }

  private getRun(runId: string): Run {
    const run = this.runs.get(runId)
    if (!run) {
      throw new Error(`Unknown Claude run: ${runId}`)
    }
    return run
  }

  start(options: Readonly<StartRunOptions>): RunSnapshot {
    const prompt = options.prompt.trim()
    if (!prompt) {
      throw new Error('Enter a prompt for Claude.')
    }
    const run: Run = {
      child: undefined,
      error: '',
      id: `run-${this.nextRunId++}`,
      status: 'running',
      stderr: '',
      stream: createStreamState(),
      version: 0,
      waiters: new Set(),
    }
    this.runs.set(run.id, run)
    const decoder = new JsonLineDecoder()
    const { executable } = this
    const cwd = resolveCwd(options.cwd)
    let child: ChildProcessWithoutNullStreams
    try {
      child = this.spawnProcess(
        executable,
        [...this.prefixArgs, ...getClaudeArgs(options.sessionId)],
        {
          ...(cwd && { cwd }),
          env: { ...process.env, ...this.environment },
          stdio: ['pipe', 'pipe', 'pipe'],
        },
      )
    } catch (error) {
      this.finish(run, 'failed', getSpawnError(executable, error))
      return this.snapshot(run)
    }
    run.child = child
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      if (run.status !== 'running') {
        return
      }
      for (const event of decoder.push(chunk)) {
        run.stream = handleClaudeEvent(run.stream, event)
      }
      this.notify(run)
    })
    child.stderr.on('data', (chunk: string) => {
      run.stderr = `${run.stderr}${chunk}`.slice(-maximumErrorCharacters)
    })
    child.stdin.on('error', () => {
      // The exit or error handler reports why the process stopped reading.
    })
    child.on('error', (error) => {
      this.finish(run, 'failed', getSpawnError(executable, error))
    })
    child.on('close', (code, signal) => {
      if (run.stream.isError) {
        this.finish(run, 'failed', run.stream.error)
        return
      }
      if (code === 0) {
        this.finish(run, 'completed')
        return
      }
      const detail = run.stderr.trim()
      const reason = signal ?? `code ${code ?? 'unknown'}`
      this.finish(run, 'failed', detail || `Claude exited with ${reason}`)
    })
    child.stdin.end(prompt)
    return this.snapshot(run)
  }

  async read(
    runId: string,
    afterVersion = -1,
    timeout = defaultWaitTimeout,
  ): Promise<RunSnapshot> {
    const run = this.getRun(runId)
    if (run.version > afterVersion || run.status !== 'running') {
      return this.snapshot(run)
    }
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = setTimeout(resolve, timeout)
    run.waiters.add(resolve)
    await promise
    clearTimeout(timer)
    run.waiters.delete(resolve)
    return this.snapshot(run)
  }

  stop(runId: string): RunSnapshot {
    const run = this.getRun(runId)
    const { child } = run
    this.finish(run, 'stopped')
    if (child && child.exitCode === null && !child.killed) {
      child.kill()
    }
    return this.snapshot(run)
  }

  stopAll(): void {
    for (const run of this.runs.values()) {
      if (run.status === 'running') {
        this.stop(run.id)
      }
    }
  }
}
