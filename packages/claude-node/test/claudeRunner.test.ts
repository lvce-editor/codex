/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { delimiter } from 'node:path'
import { afterEach, test } from 'node:test'
import type {
  ExecutableResolution,
  MockClaudeData,
  RunSnapshot,
} from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner, getClaudeArgs } from '../src/claudeClient.ts'

const missingCliRegex = /Could not find the Claude CLI/
const settingRegex = /claude\.path/
const emptyPromptRegex = /Enter a prompt/
const unknownRunRegex = /Unknown Claude run/

const nvmBinDirectory = '/home/user/.nvm/versions/node/v26.12.1/bin'

const runners = new Set<ClaudeRunner>()

afterEach(() => {
  for (const runner of runners) {
    runner.stopAll()
  }
  runners.clear()
})

const createRunner = (data?: Readonly<MockClaudeData>): ClaudeRunner => {
  const runner = new ClaudeRunner()
  if (data) {
    runner.useMockData(data)
  }
  runners.add(runner)
  return runner
}

const waitForEnd = async (
  runner: ClaudeRunner,
  runId: string,
): Promise<RunSnapshot> => {
  let snapshot = await runner.read(runId)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(runId, snapshot.version)
  }
  return snapshot
}

const waitForOutput = async (
  runner: ClaudeRunner,
  runId: string,
  expected: string,
): Promise<RunSnapshot> => {
  let snapshot = await runner.read(runId)
  while (!snapshot.output.includes(expected)) {
    assert.equal(snapshot.status, 'running')
    snapshot = await runner.read(runId, snapshot.version)
  }
  return snapshot
}

void test('builds print mode arguments for the Claude CLI', () => {
  assert.deepEqual(getClaudeArgs(), [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
  ])
  assert.deepEqual(getClaudeArgs('session-1').slice(-2), [
    '--resume',
    'session-1',
  ])
})

void test('passes the chosen permission mode to the Claude CLI', () => {
  assert.deepEqual(getClaudeArgs(undefined, 'plan'), [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    '--permission-mode',
    'plan',
  ])
  assert.deepEqual(getClaudeArgs('session-1', 'auto').slice(-4), [
    '--permission-mode',
    'auto',
    '--resume',
    'session-1',
  ])
  assert.throws(() => getClaudeArgs(undefined, 'bypassPermissions'), {
    message: 'Unknown permission mode: bypassPermissions',
  })
})

void test('spawns the Claude CLI with the chosen permission mode', async () => {
  const calls: (readonly string[])[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (_command, arguments_, _options): ChildProcessWithoutNullStreams => {
      calls.push(arguments_)
      return spawnNode('process.exit(0)')
    },
  })
  runners.add(runner)
  const started = runner.start({ permissionMode: 'acceptEdits', prompt: 'Hi' })
  await waitForEnd(runner, started.id)

  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0]?.slice(-2), ['--permission-mode', 'acceptEdits'])
})

void test('streams output from the Claude CLI', async () => {
  const runner = createRunner({ chunks: ['Hello', ' from', ' Claude'] })
  const started = runner.start({ prompt: 'Say hello' })
  assert.equal(started.status, 'running')

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.status, 'completed')
  assert.equal(snapshot.output, 'Hello from Claude')
  assert.equal(snapshot.sessionId, 'mock-session-1')
  assert.equal(snapshot.error, '')
})

void test('sends the prompt on stdin and resumes a session', async () => {
  const runner = createRunner({})
  const started = runner.start({
    prompt: '  Explain this  ',
    sessionId: 'session-7',
  })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(
    snapshot.output,
    '[resumed session-7] Mock Claude received: Explain this',
  )
  assert.equal(snapshot.sessionId, 'session-7')
})

void test('stops a running prompt', async () => {
  const runner = createRunner({ chunks: ['Working'], hang: true })
  const started = runner.start({ prompt: 'Long task' })
  await waitForOutput(runner, started.id, 'Working')

  const stopped = runner.stop(started.id)

  assert.equal(stopped.status, 'stopped')
  assert.equal(stopped.output, 'Working')
  const afterStop = await runner.read(started.id)
  assert.equal(afterStop.status, 'stopped')
})

void test('reports stderr when the CLI exits with an error', async () => {
  const runner = createRunner({ exitCode: 2, stderr: 'Invalid API key' })
  const started = runner.start({ prompt: 'Hello' })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.error, 'Invalid API key')
})

void test('reports error results from the CLI', async () => {
  const runner = createRunner({ isError: true, resultText: 'Not logged in' })
  const started = runner.start({ prompt: 'Hello' })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.error, 'Not logged in')
})

void test('reports a missing Claude executable', async () => {
  const runner = createRunner()
  runner.configure({ executable: '/nonexistent/lvce-claude-test-binary' })
  const started = runner.start({ prompt: 'Hello' })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.status, 'failed')
  assert.match(snapshot.error, missingCliRegex)
  assert.match(snapshot.error, settingRegex)
})

void test('rejects an empty prompt', () => {
  const runner = createRunner({})

  assert.throws(() => runner.start({ prompt: ' '.repeat(3) }), emptyPromptRegex)
})

void test('rejects unknown runs', async () => {
  const runner = createRunner({})

  await assert.rejects(runner.read('run-404'), unknownRunRegex)
})

const spawnNode = (code: string): ChildProcessWithoutNullStreams =>
  spawn(process.execPath, ['-e', code], { stdio: ['pipe', 'pipe', 'pipe'] })

void test('spawns the resolved Claude executable with its directory on PATH', async () => {
  const calls: { command: string; path: string | undefined }[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (): ExecutableResolution => ({
      command: '/home/user/.local/bin/claude',
      directory: '/home/user/.local/bin',
    }),
    spawn: (command, _arguments, options): ChildProcessWithoutNullStreams => {
      // Windows stores the variable as `Path`, so match the key case-insensitively.
      const pathKey = Object.keys(options.env ?? {}).find(
        (name) => name.toUpperCase() === 'PATH',
      )
      calls.push({
        command,
        path: pathKey === undefined ? undefined : options.env?.[pathKey],
      })
      return spawnNode('process.exit(0)')
    },
  })
  runners.add(runner)
  const started = runner.start({ prompt: 'Hello' })
  await waitForEnd(runner, started.id)

  assert.equal(calls.length, 1)
  assert.equal(calls[0]?.command, '/home/user/.local/bin/claude')
  assert.ok(calls[0]?.path?.startsWith(`/home/user/.local/bin${delimiter}`))
})

void test('checks the account with the resolved Claude executable', async () => {
  const commands: string[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (): ExecutableResolution => ({
      command: `${nvmBinDirectory}/claude`,
      directory: nvmBinDirectory,
    }),
    spawn: (command, _arguments, _options): ChildProcessWithoutNullStreams => {
      commands.push(command)
      return spawnNode('console.log(JSON.stringify({ loggedIn: true }))')
    },
  })

  const account = await runner.getAccount()

  assert.deepEqual(commands, [`${nvmBinDirectory}/claude`])
  assert.equal(account.loggedIn, true)
  assert.equal(account.error, '')
})

void test('reports the not-installed notice when the resolver finds nothing', async () => {
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
  })
  runners.add(runner)
  runner.configure({ executable: '/nonexistent/lvce-claude-test-binary' })
  const started = runner.start({ prompt: 'Hello' })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.status, 'failed')
  assert.match(snapshot.error, missingCliRegex)
})
