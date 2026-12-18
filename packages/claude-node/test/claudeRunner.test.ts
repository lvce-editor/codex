/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
// cspell:ignore CHECKPOINTING
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { delimiter } from 'node:path'
import { afterEach, test } from 'node:test'
import type { ExecutableResolution, MockClaudeData, RunSnapshot } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner, getClaudeArgs } from '../src/claudeClient.ts'
import { getRewindFilesArgs } from '../src/parts/ClaudeArgs/ClaudeArgs.ts'

const missingCliRegex = /Could not find the Claude CLI/
const settingRegex = /claude\.path/
const emptyPromptRegex = /Enter a prompt/
const unknownRunRegex = /Unknown Claude run/
const uuidRegex = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/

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

const waitForEnd = async (runner: ClaudeRunner, runId: string): Promise<RunSnapshot> => {
  let snapshot = await runner.read(runId)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(runId, snapshot.version)
  }
  return snapshot
}

const waitForOutput = async (runner: ClaudeRunner, runId: string, expected: string): Promise<RunSnapshot> => {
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
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
  ])
  assert.deepEqual(getClaudeArgs({ sessionId: 'session-1' }).slice(-2), ['--resume', 'session-1'])
})

void test('passes the chosen model and effort to the Claude CLI', () => {
  assert.deepEqual(getClaudeArgs({ effort: 'medium', model: 'opus' }).slice(-4), ['--model', 'opus', '--effort', 'medium'])
  assert.deepEqual(getClaudeArgs({ model: 'sonnet', permissionMode: 'plan', sessionId: 'session-1' }).slice(-6), [
    '--permission-mode',
    'plan',
    '--model',
    'sonnet',
    '--resume',
    'session-1',
  ])
  assert.equal(getClaudeArgs({}).includes('--model'), false)
  assert.equal(getClaudeArgs({}).includes('--effort'), false)
  assert.throws(() => getClaudeArgs({ model: 'claude-opus-5-5' }), {
    message: 'Unknown model: claude-opus-5-5',
  })
  assert.throws(() => getClaudeArgs({ effort: 'extreme' }), {
    message: 'Unknown effort: extreme',
  })
})

void test('passes the chosen permission mode to the Claude CLI', () => {
  assert.deepEqual(getClaudeArgs({ permissionMode: 'plan' }), [
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    '--permission-mode',
    'plan',
  ])
  assert.deepEqual(getClaudeArgs({ permissionMode: 'auto', sessionId: 'session-1' }).slice(-4), [
    '--permission-mode',
    'auto',
    '--resume',
    'session-1',
  ])
  assert.throws(() => getClaudeArgs({ permissionMode: 'bypassPermissions' }), {
    message: 'Unknown permission mode: bypassPermissions',
  })
})

void test('forks a session up to a message', () => {
  assert.deepEqual(
    getClaudeArgs({
      forkSession: true,
      resumeSessionAt: 'message-1',
      sessionId: 'session-1',
    }).slice(-5),
    ['--resume', 'session-1', '--resume-session-at', 'message-1', '--fork-session'],
  )
  assert.throws(() => getClaudeArgs({ forkSession: true }), {
    message: 'Forking needs the session to fork.',
  })
  assert.throws(() => getClaudeArgs({ sessionId: '--dangerous' }), {
    message: 'Invalid session id: --dangerous',
  })
})

void test('builds arguments to rewind code to a prompt', () => {
  assert.deepEqual(getRewindFilesArgs('session-1', 'prompt-1'), ['-p', '--resume', 'session-1', '--rewind-files', 'prompt-1'])
  assert.throws(() => getRewindFilesArgs('session-1', '-x'), {
    message: 'Invalid prompt id: -x',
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

  assert.equal(snapshot.output, '[resumed session-7] Mock Claude received: Explain this')
  assert.equal(snapshot.sessionId, 'session-7')
})

void test('sends the prompt with its uuid and reports the reply uuid', async () => {
  const runner = createRunner({})
  const started = runner.start({ prompt: 'Explain this' })

  const snapshot = await waitForEnd(runner, started.id)

  assert.match(snapshot.promptId, uuidRegex)
  assert.equal(snapshot.messageId, `mock-reply-${snapshot.promptId}`)
  assert.equal(snapshot.output, 'Mock Claude received: Explain this')
})

void test('runs a fork of a session up to a message', async () => {
  const runner = createRunner({})
  const started = runner.start({
    forkSession: true,
    prompt: 'Try again',
    resumeSessionAt: 'message-3',
    sessionId: 'session-7',
  })

  const snapshot = await waitForEnd(runner, started.id)

  assert.equal(snapshot.output, '[forked session-7 at message-3] Mock Claude received: Try again')
  assert.equal(snapshot.sessionId, 'session-7-fork')
})

void test('enables file checkpoints for prompts', async () => {
  const environments: (NodeJS.ProcessEnv | undefined)[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (_command, _arguments, options): ChildProcessWithoutNullStreams => {
      environments.push(options.env)
      return spawnNode('process.exit(0)')
    },
  })
  runners.add(runner)
  const started = runner.start({ prompt: 'Hi' })
  await waitForEnd(runner, started.id)

  assert.equal(environments[0]?.CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING, '1')
})

void test('passes the environment variables of the setting to the Claude CLI', async () => {
  const environments: (NodeJS.ProcessEnv | undefined)[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (_command, _arguments, options): ChildProcessWithoutNullStreams => {
      environments.push(options.env)
      return spawnNode('process.exit(0)')
    },
  })
  runners.add(runner)
  const environmentVariables = {
    ANTHROPIC_MODEL: 'claude-opus-5-5',
    // The runner depends on file checkpoints, so the setting cannot turn
    // them off.
    CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: '0',
  }
  const started = runner.start({ environmentVariables, prompt: 'Hi' })
  await waitForEnd(runner, started.id)
  await runner.rewindFiles({
    environmentVariables,
    promptId: 'prompt-1',
    sessionId: 'session-7',
  })

  assert.equal(environments.length, 2)
  for (const environment of environments) {
    assert.equal(environment?.ANTHROPIC_MODEL, 'claude-opus-5-5')
    assert.equal(environment.CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING, '1')
  }
})

void test('rewinds code to a prompt', async () => {
  const runner = createRunner({})
  await assert.doesNotReject(runner.rewindFiles({ promptId: 'prompt-1', sessionId: 'session-7' }))
})

void test('reports why code cannot be rewound', async () => {
  const runner = createRunner({
    rewindError: 'No file checkpoint found for this message.',
  })
  await assert.rejects(runner.rewindFiles({ promptId: 'prompt-1', sessionId: 'session-7' }), {
    message: 'Failed to rewind: No file checkpoint found for this message.',
  })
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

const spawnNode = (code: string): ChildProcessWithoutNullStreams => spawn(process.execPath, ['-e', code], { stdio: ['pipe', 'pipe', 'pipe'] })

void test('spawns the resolved Claude executable with its directory on PATH', async () => {
  const calls: { command: string; path: string | undefined }[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (): ExecutableResolution => ({
      command: '/home/user/.local/bin/claude',
      directory: '/home/user/.local/bin',
    }),
    spawn: (command, _arguments, options): ChildProcessWithoutNullStreams => {
      // Windows stores the variable as `Path`, so match the key case-insensitively.
      const pathKey = Object.keys(options.env ?? {}).find((name) => name.toUpperCase() === 'PATH')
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

void test('lists the commands of the Claude CLI with an initialize control request', async () => {
  const calls: { args: readonly string[]; env: NodeJS.ProcessEnv | undefined }[] = []
  // Echoes the request id of the initialize request in a control response,
  // like the CLI, after writing other output.
  const answer = `
let input = ''
process.stdin.on('data', (chunk) => { input += chunk })
process.stdin.on('end', () => {
  const request = JSON.parse(input)
  if (request.type !== 'control_request' || request.request.subtype !== 'initialize') process.exit(2)
  process.stdout.write('not json\\n')
  process.stdout.write(JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: 'other', response: {} } }) + '\\n')
  process.stdout.write(JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: request.request_id, response: { commands: [
    { name: 'init', description: 'Initialize a new CLAUDE.md file', argumentHint: '' },
    { name: '__remote-workflow', description: 'Internal', argumentHint: '' },
    { name: 'init', description: 'A duplicate', argumentHint: '' },
  ] } } }) + '\\n')
})
`
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (_command, arguments_, options): ChildProcessWithoutNullStreams => {
      calls.push({ args: arguments_, env: options.env })
      return spawnNode(answer)
    },
  })
  runners.add(runner)

  const list = await runner.listCommands({ cwd: '', environmentVariables: { CLAUDE_CONFIG_DIR: '/tmp/claude-config' } })

  assert.deepEqual(list, {
    commands: [{ argumentHint: '', description: 'Initialize a new CLAUDE.md file', name: 'init', source: '' }],
    error: '',
  })
  assert.deepEqual(calls[0]?.args, ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--no-session-persistence'])
  assert.equal(calls[0]?.env?.CLAUDE_CONFIG_DIR, '/tmp/claude-config')
})

void test('reports a Claude CLI that does not list its commands', async () => {
  let code = 'process.stdin.resume(); process.stdin.on("end", () => { process.stderr.write("unknown request\\n"); process.exit(1) })'
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (): ChildProcessWithoutNullStreams => spawnNode(code),
  })
  runners.add(runner)

  assert.deepEqual(await runner.listCommands({ cwd: '' }), { commands: [], error: 'unknown request' })

  // A CLI that never answers is stopped.
  code = 'setInterval(() => {}, 1000)'
  assert.deepEqual(await runner.listCommands({ cwd: '' }, 100), { commands: [], error: 'The Claude CLI did not list its commands.' })

  const missing = createRunner({ notInstalled: true })
  const result = await missing.listCommands({ cwd: '' })
  assert.deepEqual(result.commands, [])
  assert.match(result.error, missingCliRegex)
})
