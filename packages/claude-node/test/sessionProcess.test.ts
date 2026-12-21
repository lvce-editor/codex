// cspell:ignore ultracode

/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { afterEach, test } from 'node:test'
import type { ExecutableResolution, MockClaudeData, RunSnapshot, StartRunOptions } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner } from '../src/claudeClient.ts'
import { stoppedMessage } from '../src/parts/ClaudeRunner/ClaudeRunner.ts'
import { getInterruptRequest } from '../src/parts/GetInterruptRequest/GetInterruptRequest.ts'
import { getMockRunOutput, getMockSessionId } from '../src/parts/GetMockRunOutput/GetMockRunOutput.ts'
import { getMockTurnData } from '../src/parts/GetMockTurnData/GetMockTurnData.ts'
import { getPromptInput } from '../src/parts/GetPromptInput/GetPromptInput.ts'
import { canReuseSession, getSessionConfig } from '../src/parts/GetSessionConfig/GetSessionConfig.ts'
import { MockClaudeRunner } from '../src/parts/MockClaudeRunner/MockClaudeRunner.ts'

// Both the node process with the mock CLI and the in-memory mock of the
// extension worker keep one session per chat.

interface Runner {
  readonly endSession: (sessionId: string) => void
  readonly read: (runId: string, afterVersion?: number) => Promise<RunSnapshot>
  readonly start: (options: Readonly<StartRunOptions>) => RunSnapshot
  readonly stop: (runId: string) => RunSnapshot
  readonly stopAll: () => void
}

const runners = new Set<Runner>()

afterEach(() => {
  for (const runner of runners) {
    runner.stopAll()
  }
  runners.clear()
})

interface RunnerKind {
  readonly create: (data: Readonly<MockClaudeData>) => Runner
  readonly name: string
}

const spawnedArgs: (readonly string[])[] = []
const spawnedChildren: ChildProcessWithoutNullStreams[] = []

const waitForClose = async (child: ChildProcessWithoutNullStreams | undefined): Promise<void> => {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return
  }
  const { promise, resolve } = Promise.withResolvers<void>()
  child.once('close', () => {
    resolve()
  })
  await promise
}

const createProcessRunner = (data: Readonly<MockClaudeData>): ClaudeRunner => {
  const runner = new ClaudeRunner({
    spawn: (command, arguments_, options): ChildProcessWithoutNullStreams => {
      spawnedArgs.push(arguments_)
      const child = spawn(command, arguments_, options)
      spawnedChildren.push(child)
      return child
    },
  })
  runner.useMockData(data)
  runners.add(runner)
  return runner
}

const runnerKinds: readonly RunnerKind[] = [
  { create: createProcessRunner, name: 'node process' },
  {
    create: (data): MockClaudeRunner => {
      const runner = new MockClaudeRunner(data)
      runners.add(runner)
      return runner
    },
    name: 'in-memory mock',
  },
]

const waitForEnd = async (runner: Runner, runId: string): Promise<RunSnapshot> => {
  let snapshot = await runner.read(runId)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(runId, snapshot.version)
  }
  return snapshot
}

const waitForOutput = async (runner: Runner, runId: string, expected: string): Promise<RunSnapshot> => {
  let snapshot = await runner.read(runId)
  while (!snapshot.output.includes(expected)) {
    assert.equal(snapshot.status, 'running')
    snapshot = await runner.read(runId, snapshot.version)
  }
  return snapshot
}

const runPrompt = async (runner: Runner, options: Readonly<StartRunOptions>): Promise<RunSnapshot> => waitForEnd(runner, runner.start(options).id)

const textEvents = (text: string): readonly unknown[] => [
  { event: { content_block: { text: '', type: 'text' }, index: 0, type: 'content_block_start' }, type: 'stream_event' },
  { event: { delta: { text, type: 'text_delta' }, index: 0, type: 'content_block_delta' }, type: 'stream_event' },
]

const successResult = (text: string): unknown => ({ is_error: false, result: text, subtype: 'success', type: 'result' })

for (const kind of runnerKinds) {
  void test(`${kind.name}: answers a follow-up prompt in the same session`, async () => {
    const runner = kind.create({})
    const first = await runPrompt(runner, { prompt: 'First' })
    assert.equal(first.status, 'completed')
    assert.equal(first.output, 'Mock Claude received: First')

    const second = await runPrompt(runner, { prompt: 'Second', sessionId: first.sessionId })

    assert.equal(second.status, 'completed')
    assert.equal(second.output, '[session mock-session-1, prompt 2] Mock Claude received: Second')
    assert.equal(second.sessionId, 'mock-session-1')
  })

  void test(`${kind.name}: interrupts a stopped turn and keeps the session`, async () => {
    const runner = kind.create({ turns: [{ chunks: ['Working'], hang: true, prompt: 'Hang' }] })
    const started = runner.start({ prompt: 'Hang' })
    const running = await waitForOutput(runner, started.id, 'Working')

    const stopped = runner.stop(started.id)
    assert.equal(stopped.status, 'stopped')
    assert.equal(stopped.output, 'Working')

    const next = await runPrompt(runner, { prompt: 'Next', sessionId: running.sessionId })
    assert.equal(next.status, 'completed')
    assert.equal(next.output, '[session mock-session-1, prompt 2] Mock Claude received: Next')
    const afterStop = await runner.read(started.id)
    assert.equal(afterStop.status, 'stopped')
    assert.equal(afterStop.output, 'Working')
  })

  void test(`${kind.name}: resumes the session after the CLI exits during a turn`, async () => {
    const runner = kind.create({
      turns: [{ events: textEvents('Partial answer'), exitCode: 1, prompt: 'Crash', stderr: 'The mock CLI crashed.' }],
    })
    const first = await runPrompt(runner, { prompt: 'First' })

    const crashed = await runPrompt(runner, { prompt: 'Crash', sessionId: first.sessionId })
    assert.equal(crashed.status, 'failed')
    assert.equal(crashed.output, 'Partial answer')
    assert.equal(crashed.error, 'Claude Code process exited with code 1.')
    assert.equal(crashed.errorDetail, 'The mock CLI crashed.')
    assert.equal(crashed.errorKind, 'exitCode')

    const next = await runPrompt(runner, { prompt: 'Next', sessionId: crashed.sessionId })
    assert.equal(next.status, 'completed')
    assert.equal(next.output, '[resumed mock-session-1] Mock Claude received: Next')
  })

  void test(`${kind.name}: starts a new session for a prompt without a session`, async () => {
    const runner = kind.create({})
    const first = await runPrompt(runner, { prompt: 'First' })
    runner.endSession(first.sessionId)

    const fresh = await runPrompt(runner, { prompt: 'Fresh' })

    assert.equal(fresh.output, 'Mock Claude received: Fresh')
  })

  void test(`${kind.name}: resumes an ended session in a new process`, async () => {
    const runner = kind.create({})
    const first = await runPrompt(runner, { prompt: 'First' })
    runner.endSession(first.sessionId)

    const next = await runPrompt(runner, { prompt: 'Next', sessionId: first.sessionId })

    assert.equal(next.output, '[resumed mock-session-1] Mock Claude received: Next')
  })

  void test(`${kind.name}: continues the session in a new process when the model changes`, async () => {
    const runner = kind.create({})
    const first = await runPrompt(runner, { prompt: 'First' })

    const next = await runPrompt(runner, { model: 'opus', prompt: 'Next', sessionId: first.sessionId })

    assert.equal(next.output, '[resumed mock-session-1] Mock Claude received: Next')
  })

  void test(`${kind.name}: forks a session in a new process`, async () => {
    const runner = kind.create({})
    const first = await runPrompt(runner, { prompt: 'First' })

    const fork = await runPrompt(runner, { forkSession: true, prompt: 'Fork', sessionId: first.sessionId })
    assert.equal(fork.output, '[forked mock-session-1] Mock Claude received: Fork')
    assert.equal(fork.sessionId, 'mock-session-1-fork')

    const followUp = await runPrompt(runner, { prompt: 'Again', sessionId: fork.sessionId })
    assert.equal(followUp.output, '[session mock-session-1-fork, prompt 2] Mock Claude received: Again')
  })

  void test(`${kind.name}: continues a turn after an unknown control request`, async () => {
    const runner = kind.create({
      events: [
        ...textEvents('Before.'),
        { request: { subtype: 'unknown_subtype' }, request_id: 'request-1', type: 'control_request' },
        successResult('Before.'),
      ],
    })

    const snapshot = await runPrompt(runner, { prompt: 'Go' })

    assert.equal(snapshot.status, 'completed')
    assert.equal(snapshot.output, 'Before.')
    assert.equal(snapshot.error, '')
  })

  void test(`${kind.name}: fails a turn that ends without a result`, async () => {
    const runner = kind.create({ events: textEvents('No result') })

    const snapshot = await runPrompt(runner, { prompt: 'Go' })

    assert.equal(snapshot.status, 'failed')
    assert.equal(snapshot.errorKind, 'malformedOutput')
  })
}

void test('writes follow-up prompts to the running CLI process', async () => {
  spawnedArgs.length = 0
  const runner = createProcessRunner({})
  const first = await runPrompt(runner, { prompt: 'First' })
  await runPrompt(runner, { prompt: 'Second', sessionId: first.sessionId })
  await runPrompt(runner, { prompt: 'Third', sessionId: first.sessionId })

  assert.equal(spawnedArgs.length, 1)
  assert.ok(!spawnedArgs[0]?.includes('--resume'))
})

void test('answers a prompt sent during a turn after that turn', async () => {
  const runner = createProcessRunner({ delayMs: 50 })
  const first = runner.start({ prompt: 'First' })
  const running = await waitForOutput(runner, first.id, 'Mock')
  const second = runner.start({ prompt: 'Second', sessionId: running.sessionId })

  const firstEnd = await waitForEnd(runner, first.id)
  const secondEnd = await waitForEnd(runner, second.id)

  assert.equal(firstEnd.output, 'Mock Claude received: First')
  assert.equal(secondEnd.output, '[session mock-session-1, prompt 2] Mock Claude received: Second')
})

void test('resumes the session after the CLI exits between turns', async () => {
  spawnedArgs.length = 0
  const runner = createProcessRunner({ turns: [{ events: [successResult('Bye')], exitCode: 3, prompt: 'Exit' }] })
  const first = await runPrompt(runner, { prompt: 'Exit' })
  // The turn reported its result, but the process exited with an error.
  assert.equal(first.status, 'completed')

  await waitForClose(spawnedChildren.at(-1))
  const next = await runPrompt(runner, { prompt: 'Next', sessionId: first.sessionId })

  assert.equal(next.output, '[resumed mock-session-1] Mock Claude received: Next')
  assert.equal(spawnedArgs.length, 2)
  assert.deepEqual(spawnedArgs[1]?.slice(-2), ['--resume', 'mock-session-1'])
})

const spawnNode = (code: string): ChildProcessWithoutNullStreams => spawn(process.execPath, ['-e', code], { stdio: ['pipe', 'pipe', 'pipe'] })

// A fake CLI that echoes the lines it receives on stderr and answers prompts
// only when told to.
const recordingCli = `
let buffer = ''
const write = (event) => process.stdout.write(JSON.stringify(event) + '\\n')
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => {
  buffer += chunk
  let index
  while ((index = buffer.indexOf('\\n')) !== -1) {
    const line = buffer.slice(0, index)
    buffer = buffer.slice(index + 1)
    process.stderr.write(line + '\\n')
    const event = JSON.parse(line)
    if (event.type === 'user') {
      write({ type: 'system', subtype: 'init', session_id: 'session-1' })
      write({ type: 'control_request', request_id: 'request-1', request: { subtype: 'can_use_tool', tool_name: 'Bash', input: {}, tool_use_id: 'tool-1' } })
    }
  }
})
process.stdin.on('end', () => process.exit(0))
`

void test('stops with an interrupt control request instead of ending the process', async () => {
  const children: ChildProcessWithoutNullStreams[] = []
  const runner = new ClaudeRunner({
    interruptTimeout: 200,
    resolveExecutable: (executable): ExecutableResolution => ({ command: executable, directory: undefined }),
    spawn: (): ChildProcessWithoutNullStreams => {
      const child = spawnNode(recordingCli)
      children.push(child)
      return child
    },
  })
  runners.add(runner)
  const started = runner.start({ prompt: 'Go' })
  let snapshot = await runner.read(started.id)
  while (snapshot.sessionId !== 'session-1') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  const interruptLine = getInterruptRequest('interrupt-1').trim()
  const received = Promise.withResolvers<void>()
  let stderr = ''
  children[0]?.stderr.on('data', (chunk: string) => {
    stderr += chunk
    if (stderr.includes(interruptLine)) {
      received.resolve()
    }
  })

  runner.stop(started.id)
  await received.promise

  assert.equal(children[0]?.exitCode, null)

  // The fake CLI does not end the interrupted turn, so its process is stopped.
  const { promise, resolve } = Promise.withResolvers<void>()
  children[0]?.once('close', () => {
    resolve()
  })
  await promise
})

void test('denies control requests of a stopped turn', async () => {
  const children: ChildProcessWithoutNullStreams[] = []
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({ command: executable, directory: undefined }),
    spawn: (): ChildProcessWithoutNullStreams => {
      // Writes a permission request only after the interrupt.
      const child = spawnNode(`
let buffer = ''
const write = (event) => process.stdout.write(JSON.stringify(event) + '\\n')
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => {
  buffer += chunk
  let index
  while ((index = buffer.indexOf('\\n')) !== -1) {
    const event = JSON.parse(buffer.slice(0, index))
    buffer = buffer.slice(index + 1)
    if (event.type === 'user') {
      write({ type: 'system', subtype: 'init', session_id: 'session-1' })
    } else if (event.type === 'control_request') {
      write({ type: 'control_request', request_id: 'request-2', request: { subtype: 'can_use_tool', tool_name: 'Bash', input: {}, tool_use_id: 'tool-2' } })
    } else if (event.type === 'control_response') {
      process.stderr.write(JSON.stringify(event.response) + '\\n')
      write({ type: 'result', subtype: 'error_during_execution', is_error: false, result: '', session_id: 'session-1' })
    }
  }
})
process.stdin.on('end', () => process.exit(0))
`)
      children.push(child)
      return child
    },
  })
  runners.add(runner)
  const started = runner.start({ prompt: 'Go' })
  let snapshot = await runner.read(started.id)
  while (snapshot.sessionId !== 'session-1') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  const { promise, resolve } = Promise.withResolvers<string>()
  children[0]?.stderr.setEncoding('utf8')
  children[0]?.stderr.once('data', (chunk: string) => {
    resolve(chunk)
  })

  runner.stop(started.id)

  assert.deepEqual(JSON.parse(await promise), {
    request_id: 'request-2',
    response: { behavior: 'deny', message: stoppedMessage },
    subtype: 'success',
  })
  const afterStop = await runner.read(started.id)
  assert.equal(afterStop.status, 'stopped')
  assert.equal(children[0]?.exitCode, null)
})

void test('ends idle CLI processes beyond the maximum', async () => {
  const runner = createProcessRunner({})
  const sessions = ['session-a', 'session-b', 'session-c', 'session-d']
  for (const sessionId of sessions) {
    await runPrompt(runner, { prompt: 'Hi', sessionId })
  }
  spawnedArgs.length = 0

  // The process of the session idle longest ended.
  await runPrompt(runner, { prompt: 'Again', sessionId: 'session-d' })
  await runPrompt(runner, { prompt: 'Again', sessionId: 'session-a' })

  assert.equal(spawnedArgs.length, 1)
  assert.deepEqual(spawnedArgs[0]?.slice(-2), ['--resume', 'session-a'])
})

void test('reuses a session only for the same options', () => {
  assert.equal(canReuseSession({ prompt: 'Hi' }), false)
  assert.equal(canReuseSession({ prompt: 'Hi', sessionId: 'session-1' }), true)
  assert.equal(canReuseSession({ forkSession: true, prompt: 'Hi', sessionId: 'session-1' }), false)
  assert.equal(canReuseSession({ prompt: 'Hi', resumeSessionAt: 'message-1', sessionId: 'session-1' }), false)

  const config = getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Hi' }, '/repo')
  assert.equal(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Other prompt', sessionId: 'session-1' }, '/repo'), config)
  assert.notEqual(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Hi' }, '/other'), config)
  assert.notEqual(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, permissionMode: 'plan', prompt: 'Hi' }, '/repo'), config)
  assert.notEqual(getSessionConfig({ effort: 'high', environmentVariables: { A: '1', B: '2' }, prompt: 'Hi' }, '/repo'), config)
  // Ultracode is a CLI setting, so a changed switch starts a new CLI process.
  assert.notEqual(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Hi', ultracode: true }, '/repo'), config)
  // Fast mode is a CLI setting too.
  assert.notEqual(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, fastMode: true, prompt: 'Hi' }, '/repo'), config)
  // Thinking is a CLI option too. On is the default, the same as no choice.
  assert.notEqual(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Hi', thinking: false }, '/repo'), config)
  assert.equal(getSessionConfig({ environmentVariables: { A: '1', B: '2' }, prompt: 'Hi', thinking: true }, '/repo'), config)
})

void test('uses the mock turn whose text the prompt contains', () => {
  const data: MockClaudeData = { chunks: ['Default'], turns: [{ chunks: ['Hanging'], hang: true, prompt: 'Hang' }] }

  assert.deepEqual(getMockTurnData(data, 'Please hang'), data)
  assert.deepEqual(getMockTurnData(data, 'Hang on'), { ...data, chunks: ['Hanging'], hang: true })
})

void test('names the thinking mode of the mock CLI only when the run sets one', () => {
  const args = ['--input-format', 'stream-json']
  const disabled = getMockRunOutput({}, [...args, '--thinking', 'disabled'], getPromptInput('Hi', 'prompt-1'))
  const defaultThinking = getMockRunOutput({}, args, getPromptInput('Hi', 'prompt-1'))

  assert.ok(disabled.lines.some(({ line }) => line.includes('"Thinking: disabled. Mock Claude received: Hi"')))
  assert.ok(defaultThinking.lines.some(({ line }) => line.includes('"Mock Claude received: Hi"')))
  assert.equal(
    defaultThinking.lines.some(({ line }) => line.includes('Thinking:')),
    false,
  )
})

void test('labels follow-up prompts of the mock CLI with their session', () => {
  const args = ['--input-format', 'stream-json']
  const sessionId = getMockSessionId({}, args)
  const first = getMockRunOutput({}, args, getPromptInput('One', 'prompt-1'), { promptNumber: 1, sessionId })
  const second = getMockRunOutput({}, args, getPromptInput('Two', 'prompt-2'), { promptNumber: 2, sessionId })

  assert.equal(sessionId, 'mock-session-1')
  assert.ok(first.hasResult)
  assert.ok(first.lines.some(({ line }) => line.includes('"Mock Claude received: One"')))
  assert.ok(second.lines.some(({ line }) => line.includes('"[session mock-session-1, prompt 2] Mock Claude received: Two"')))
  assert.equal(getMockSessionId({}, ['--resume', 'session-7', '--fork-session']), 'session-7-fork')
  assert.equal(getMockSessionId({ sessionId: 'session-9' }, [], 'session-9-2'), 'session-9-2')
})

const getMockFastModeState = (data: Readonly<MockClaudeData>, args: readonly string[]): unknown =>
  (JSON.parse(getMockRunOutput(data, args, 'Hi').lines[0].line) as { readonly fast_mode_state?: string }).fast_mode_state

void test('reports fast mode in the init event of the mock CLI when the settings choose it', () => {
  const fastArgs = ['--settings', '{"fastMode":true}']
  assert.equal(getMockFastModeState({}, fastArgs), 'on')
  assert.equal(getMockFastModeState({ fastModeUnsupported: true }, fastArgs), 'off')
  assert.equal(getMockFastModeState({}, []), undefined)
  assert.equal(getMockFastModeState({}, ['--settings', '{"ultracode":true}']), undefined)
})
