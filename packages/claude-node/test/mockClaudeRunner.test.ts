/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import type { MockClaudeData, PermissionDecision, RunSnapshot } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner } from '../src/claudeClient.ts'
import { MockClaudeRunner } from '../src/parts/MockClaudeRunner/MockClaudeRunner.ts'

const missingCliRegex = /Could not find the Claude CLI/
const emptyPromptRegex = /Enter a prompt/
const unknownRunRegex = /Unknown Claude run/

interface Runner {
  readonly read: (runId: string, afterVersion?: number) => Promise<RunSnapshot>
  readonly start: (options: {
    readonly forkSession?: boolean
    readonly prompt: string
    readonly resumeSessionAt?: string
    readonly sessionId?: string
  }) => RunSnapshot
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

const createProcessRunner = (data: Readonly<MockClaudeData>): ClaudeRunner => {
  const runner = new ClaudeRunner()
  runner.useMockData(data)
  runners.add(runner)
  return runner
}

const createMemoryRunner = (data: Readonly<MockClaudeData>): MockClaudeRunner => {
  const runner = new MockClaudeRunner(data)
  runners.add(runner)
  return runner
}

const runToEnd = async (runner: Runner, sessionId?: string): Promise<RunSnapshot> => {
  const started = runner.start({
    prompt: ' Hello ',
    ...(sessionId && { sessionId }),
  })
  assert.equal(started.status, 'running')
  let snapshot = await runner.read(started.id)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  return snapshot
}

const runPrompt = async (runner: Runner, prompt: string): Promise<RunSnapshot> => {
  const started = runner.start({ prompt })
  let snapshot = await runner.read(started.id)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  return snapshot
}

// The version counts output chunks, which depend on how the child process
// output is split, so it is not compared. The node process uses a random
// prompt uuid, and the mock CLI derives the reply uuid from it.
const withoutVersion = (snapshot: Readonly<RunSnapshot>): Omit<RunSnapshot, 'messageId' | 'promptId' | 'version'> => {
  const { messageId: _messageId, promptId: _promptId, version: _version, ...rest } = snapshot
  return rest
}

const assertSameRun = async (data: Readonly<MockClaudeData>, sessionId?: string): Promise<RunSnapshot> => {
  const expected = await runToEnd(createProcessRunner(data), sessionId)
  const actual = await runToEnd(createMemoryRunner(data), sessionId)
  assert.deepEqual(withoutVersion(actual), withoutVersion(expected))
  return actual
}

const apiErrorEvents = (error: string, text: string, apiError?: string): readonly unknown[] => [
  {
    error,
    is_api_error_message: true,
    message: {
      content: [{ text, type: 'text' }],
      id: 'synthetic-message-1',
      model: '<synthetic>',
      role: 'assistant',
      type: 'message',
    },
    parent_tool_use_id: null,
    type: 'assistant',
  },
  {
    ...(apiError && { api_error: apiError }),
    is_error: true,
    result: text,
    subtype: 'success',
    type: 'result',
  },
]

void test('streams the same text as the mock CLI', async () => {
  const snapshot = await assertSameRun({})
  assert.equal(snapshot.status, 'completed')
  assert.equal(snapshot.output, 'Mock Claude received: Hello')
  assert.equal(snapshot.sessionId, 'mock-session-1')
})

void test('resumes a session like the mock CLI', async () => {
  const snapshot = await assertSameRun({}, 'session-7')
  assert.equal(snapshot.sessionId, 'session-7')
  assert.equal(snapshot.output, '[resumed session-7] Mock Claude received: Hello')
})

void test('reports a failed CLI like the mock CLI', async () => {
  const snapshot = await assertSameRun({
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })
  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.error, 'Claude Code process exited with code 1.')
  assert.equal(snapshot.errorDetail, 'Invalid API key')
  assert.equal(snapshot.errorKind, 'exitCode')
})

void test('fails only the runs whose prompt contains failingPrompt', async () => {
  const runner = createMemoryRunner({ failingPrompt: 'First', stderr: 'Mock failure' })
  const failed = await runPrompt(runner, 'First turn')
  assert.equal(failed.status, 'failed')
  assert.equal(failed.error, 'Claude Code process exited with code 1.')
  assert.equal(failed.errorDetail, 'Mock failure')
  const succeeded = await runPrompt(runner, 'Second turn')
  assert.equal(succeeded.status, 'completed')
  assert.equal(succeeded.output, 'Mock Claude received: Second turn')
})

void test('keeps partial output of a crash like the mock CLI', async () => {
  const snapshot = await assertSameRun({
    chunks: ['Partial ', 'answer'],
    delayMs: 5,
    exitCode: 137,
  })
  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.output, 'Partial answer')
})

void test('reports error results like the mock CLI', async () => {
  const snapshot = await assertSameRun({
    isError: true,
    resultText: 'Something went wrong',
  })
  assert.equal(snapshot.status, 'failed')
})

void test('classifies scripted events like the mock CLI', async () => {
  const notLoggedIn = await assertSameRun({
    events: apiErrorEvents('authentication_failed', 'Not logged in · Please run /login', 'no_credential'),
  })
  assert.equal(notLoggedIn.errorKind, 'notLoggedIn')

  const usageLimit = await assertSameRun({
    events: [
      {
        rate_limit_info: {
          rateLimitType: 'five_hour',
          resetsAt: 1_800_000_000,
          status: 'rejected',
        },
        type: 'rate_limit_event',
      },
      ...apiErrorEvents('rate_limit', "You've hit your usage limit"),
    ],
  })
  assert.equal(usageLimit.errorKind, 'usageLimit')
  assert.equal(usageLimit.rateLimit?.rateLimitType, 'five_hour')

  const malformed = await assertSameRun({
    events: ['not json', 'still not json', 42],
  })
  assert.equal(malformed.errorKind, 'malformedOutput')
})

void test('streams tool calls like the mock CLI', async () => {
  const snapshot = await assertSameRun({
    events: [
      {
        event: {
          content_block: {
            id: 'tool-1',
            input: {},
            name: 'Read',
            type: 'tool_use',
          },
          index: 1,
          type: 'content_block_start',
        },
        type: 'stream_event',
      },
      {
        event: {
          delta: {
            partial_json: '{"file_path":"/a.txt"}',
            type: 'input_json_delta',
          },
          index: 1,
          type: 'content_block_delta',
        },
        type: 'stream_event',
      },
      {
        message: {
          content: [
            {
              content: 'file content',
              tool_use_id: 'tool-1',
              type: 'tool_result',
            },
          ],
          role: 'user',
        },
        type: 'user',
      },
      {
        is_error: false,
        result: 'Done',
        subtype: 'success',
        type: 'result',
      },
    ],
  })
  assert.equal(snapshot.status, 'completed')
  assert.equal(snapshot.blocks.length > 0, true)
})

void test('reads the same account as the mock CLI', async () => {
  const accounts: readonly MockClaudeData[] = [
    {},
    { account: { subscriptionType: 'max' } },
    { account: { subscriptionType: null } },
    { account: { loggedIn: false } },
  ]
  for (const data of accounts) {
    const expected = await createProcessRunner(data).getAccount()
    const actual = await createMemoryRunner(data).getAccount()
    assert.deepEqual(actual, expected)
  }
})

void test('reads the same usage as the mock CLI', async () => {
  const cases: readonly MockClaudeData[] = [{}, { usageText: 'Current session: 5% used · resets 1:50pm (UTC)' }, { usageError: 'Not logged in' }]
  for (const data of cases) {
    const expected = await createProcessRunner(data).getUsage({ cwd: '' })
    const actual = await createMemoryRunner(data).getUsage()
    assert.deepEqual(actual, expected)
  }
  const usage = await createProcessRunner({}).getUsage({ cwd: '' })
  assert.equal(usage.error, '')
  assert.deepEqual(
    usage.limits.map((limit) => [limit.name, limit.percent]),
    [
      ['Current session', 31],
      ['Current week (all models)', 15],
      ['Current week (Fable)', 0],
    ],
  )
  const failed = await createProcessRunner({ usageError: 'Not logged in' }).getUsage({ cwd: '' })
  assert.equal(failed.error, 'Not logged in')
})

const mockCommands: readonly unknown[] = [
  {
    argumentHint: '<optional custom summarization instructions>',
    builtin: true,
    description: 'Free up context by summarizing the conversation so far',
    name: 'compact',
  },
  { argumentHint: '', description: 'Render the morning brief (user)', descriptionEnding: ' (user)', name: 'morning', source: 'user' },
]

const mockHooks = {
  events: [{ hookCount: 1, name: 'PreToolUse', summary: 'Before tool execution', supportsMatcher: true }],
  hooks: [{ displayText: 'npm run lint', event: 'PreToolUse', matcher: 'Edit|Write', sourceLabel: 'User settings', type: 'command' }],
}

void test('lists the same hooks as the mock CLI', async () => {
  const cases: readonly MockClaudeData[] = [{}, { hooks: mockHooks }, { hooksError: 'Not logged in' }]
  for (const data of cases) {
    const expected = await createProcessRunner(data).getHooks({ cwd: '' })
    const actual = await createMemoryRunner(data).getHooks()
    assert.deepEqual(actual, expected)
  }
  assert.deepEqual(await createProcessRunner({ hooks: mockHooks }).getHooks({ cwd: '' }), {
    error: '',
    events: [{ name: 'PreToolUse', summary: 'Before tool execution' }],
    hooks: [{ event: 'PreToolUse', matcher: 'Edit|Write', source: 'User settings', text: 'npm run lint', type: 'command' }],
  })
  // Without hooks in the mock data, the CLI lists none.
  assert.deepEqual(await createProcessRunner({}).getHooks({ cwd: '' }), { error: '', events: [], hooks: [] })
  assert.deepEqual(await createProcessRunner({ hooksError: 'Not logged in' }).getHooks({ cwd: '' }), {
    error: 'Not logged in',
    events: [],
    hooks: [],
  })
})

const mockMcpServers = [
  { name: 'github', scope: 'user', status: 'connected', tools: [{ description: 'Create an issue', name: 'create_issue' }] },
  { error: 'Connection closed', name: 'broken', scope: 'project', status: 'failed' },
]

void test('lists the same MCP servers as the mock CLI', async () => {
  const cases: readonly MockClaudeData[] = [{}, { mcpServers: mockMcpServers }, { mcpStatusError: 'Not logged in' }]
  for (const data of cases) {
    const expected = await createProcessRunner(data).getMcpStatus({ cwd: '' })
    const actual = await createMemoryRunner(data).getMcpStatus()
    assert.deepEqual(actual, expected)
  }
  assert.deepEqual(await createProcessRunner({ mcpServers: mockMcpServers }).getMcpStatus({ cwd: '' }), {
    error: '',
    servers: [
      {
        error: '',
        name: 'github',
        scope: 'user',
        status: 'connected',
        tools: [{ description: 'Create an issue', name: 'create_issue' }],
        version: '',
      },
      { error: 'Connection closed', name: 'broken', scope: 'project', status: 'failed', tools: [], version: '' },
    ],
  })
  // Without MCP servers in the mock data, the CLI lists none.
  assert.deepEqual(await createProcessRunner({}).getMcpStatus({ cwd: '' }), { error: '', servers: [] })
  assert.deepEqual(await createProcessRunner({ mcpStatusError: 'Not logged in' }).getMcpStatus({ cwd: '' }), {
    error: 'Not logged in',
    servers: [],
  })
  // The commands of the mock CLI are still listed on their own.
  const commands = await createProcessRunner({ mcpServers: mockMcpServers }).listCommands({ cwd: '' })
  assert.equal(commands.error, '')
})

const mockContextUsage = {
  categories: [
    { id: 'system_prompt', kind: 'used', name: 'System prompt', tokens: 3400 },
    { id: 'messages', kind: 'used', name: 'Messages', tokens: 4000 },
    { id: 'free_space', kind: 'free', name: 'Free space', tokens: 359_600 },
  ],
  maxTokens: 400_000,
  model: 'claude-opus-5-5',
  percentage: 2,
  totalTokens: 7400,
}

void test('reports the same context usage as the mock CLI', async () => {
  const cases: readonly MockClaudeData[] = [{}, { contextUsage: mockContextUsage }, { contextUsageError: 'Not logged in' }]
  for (const data of cases) {
    const expected = await createProcessRunner(data).getContextUsage({ cwd: '', model: 'opus', sessionId: 'session-7' })
    const actual = await createMemoryRunner(data).getContextUsage()
    assert.deepEqual(actual, expected)
  }
  const usage = await createProcessRunner({ contextUsage: mockContextUsage }).getContextUsage({ cwd: '', sessionId: 'session-7' })
  assert.equal(usage.error, '')
  assert.equal(usage.totalTokens, 7400)
  assert.equal(usage.model, 'claude-opus-5-5')
  assert.deepEqual(
    usage.categories.map((category) => category.name),
    ['System prompt', 'Messages', 'Free space'],
  )
  const failed = await createProcessRunner({ contextUsageError: 'Not logged in' }).getContextUsage({ cwd: '' })
  assert.equal(failed.error, 'Not logged in')
  // An invalid session id is not passed to the CLI.
  const invalid = await createProcessRunner({}).getContextUsage({ cwd: '', sessionId: '--help' })
  assert.equal(invalid.error, 'Invalid session id: --help')
})

void test('lists the same commands as the mock CLI', async () => {
  const cases: readonly MockClaudeData[] = [{}, { commands: mockCommands }, { commandsError: 'Not logged in' }]
  for (const data of cases) {
    const expected = await createProcessRunner(data).listCommands({ cwd: '' })
    const actual = await createMemoryRunner(data).listCommands()
    assert.deepEqual(actual, expected)
  }
  assert.deepEqual(await createProcessRunner({ commands: mockCommands }).listCommands({ cwd: '' }), {
    commands: [
      {
        aliases: [],
        argumentHint: '<optional custom summarization instructions>',
        description: 'Free up context by summarizing the conversation so far',
        name: 'compact',
        source: '',
      },
      { aliases: [], argumentHint: '', description: 'Render the morning brief', name: 'morning', source: 'user' },
    ],
    error: '',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
  // Without commands in the response, only the commands of the extension are shown.
  assert.deepEqual(await createProcessRunner({}).listCommands({ cwd: '' }), {
    commands: [],
    error: '',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
  assert.deepEqual(await createProcessRunner({ commandsError: 'Not logged in' }).listCommands({ cwd: '' }), {
    commands: [],
    error: 'Not logged in',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
})

void test('logs the mock account in after a successful login', async () => {
  const runner = createMemoryRunner({ account: { authMethod: 'none', loggedIn: false } })
  const before = await runner.getAccount()
  assert.equal(before.loggedIn, false)

  assert.deepEqual(await runner.login({ cwd: '/workspace', method: 'subscription' }), { error: '', finished: true })

  const account = await runner.getAccount()
  assert.equal(account.loggedIn, true)
  assert.equal(account.authMethod, 'claude.ai')
  assert.equal(account.subscriptionType, 'pro')
})

void test('reports a failed login and keeps the mock account logged out', async () => {
  const withStderr = createMemoryRunner({ account: { loggedIn: false }, login: { exitCode: 1, stderr: 'OAuth error: invalid code' } })
  assert.deepEqual(await withStderr.login({ cwd: '/workspace', method: 'console' }), { error: 'OAuth error: invalid code', finished: true })
  const after = await withStderr.getAccount()
  assert.equal(after.loggedIn, false)

  const withoutStderr = createMemoryRunner({ account: { loggedIn: false }, login: { exitCode: 2 } })
  assert.deepEqual(await withoutStderr.login({ cwd: '/workspace', method: 'subscription' }), {
    error: '"claude auth login" exited with code 2.',
    finished: true,
  })

  const missing = createMemoryRunner({ notInstalled: true })
  const result = await missing.login({ cwd: '/workspace', method: 'subscription' })
  assert.equal(result.finished, true)
  assert.match(result.error, missingCliRegex)
})

void test('logs the mock account out after a successful logout', async () => {
  const runner = createMemoryRunner({ account: { subscriptionType: 'max' } })
  const before = await runner.getAccount()
  assert.equal(before.loggedIn, true)

  assert.deepEqual(await runner.logout(), { error: '' })

  const account = await runner.getAccount()
  assert.equal(account.loggedIn, false)
  assert.equal(account.authMethod, 'none')
})

void test('reports a failed logout, keeps the mock account and logs the stderr', async () => {
  const withStderr = createMemoryRunner({ logout: { exitCode: 1, stderr: 'Failed to remove credentials\n' } })
  assert.deepEqual(await withStderr.logout(), { error: 'Failed to remove credentials' })
  const kept = await withStderr.getAccount()
  assert.equal(kept.loggedIn, true)
  assert.equal(withStderr.getLogs(), 'Failed to remove credentials\n')

  const withoutStderr = createMemoryRunner({ logout: { exitCode: 2 } })
  assert.deepEqual(await withoutStderr.logout(), { error: '"claude auth logout" exited with code 2.' })

  const missing = createMemoryRunner({ notInstalled: true })
  const missingResult = await missing.logout()
  assert.match(missingResult.error, missingCliRegex)
})

void test('logs the stderr and the exit code of a mock CLI process that fails', async () => {
  const runner = createMemoryRunner({ chunks: [], exitCode: 1, stderr: 'Invalid API key' })
  assert.equal(runner.getLogs(), '')

  const snapshot = await runToEnd(runner)

  assert.equal(snapshot.status, 'failed')
  assert.equal(runner.getLogs(), 'Invalid API key\nClaude Code process exited with code 1.\n')
})

void test('reports a missing Claude CLI for runs and the account', async () => {
  const runner = createMemoryRunner({ notInstalled: true })
  const snapshot = await runToEnd(runner)
  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.errorKind, 'notInstalled')
  assert.match(snapshot.error, missingCliRegex)

  const account = await runner.getAccount()
  assert.equal(account.installed, false)
  assert.equal(account.loggedIn, false)
  assert.match(account.error, missingCliRegex)

  const commands = await runner.listCommands()
  assert.deepEqual(commands.commands, [])
  assert.match(commands.error, missingCliRegex)
})

void test('stops a running prompt', async () => {
  const runner = createMemoryRunner({ chunks: ['Working'], hang: true })
  const started = runner.start({ prompt: 'Hello' })
  let snapshot = await runner.read(started.id)
  while (snapshot.output !== 'Working') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  assert.equal(snapshot.status, 'running')

  const stopped = runner.stop(started.id)
  assert.equal(stopped.status, 'stopped')
  assert.equal(stopped.output, 'Working')
  const afterStop = await runner.read(started.id)
  assert.equal(afterStop.status, 'stopped')
})

void test('stops running prompts when the mock data changes', async () => {
  const runner = createMemoryRunner({ hang: true })
  const started = runner.start({ prompt: 'Hello' })
  runner.useMockData({ chunks: ['Next'] })
  const afterStop = await runner.read(started.id)
  assert.equal(afterStop.status, 'stopped')

  const next = await runToEnd(runner)
  assert.equal(next.output, 'Next')
})

void test('rejects empty prompts and unknown runs', async () => {
  const runner = createMemoryRunner({})
  assert.throws(() => runner.start({ prompt: '  ' }), emptyPromptRegex)
  await assert.rejects(runner.read('run-404'), unknownRunRegex)
})

void test('forks a session like the mock CLI', async () => {
  const options = {
    forkSession: true,
    prompt: 'Again',
    resumeSessionAt: 'message-3',
    sessionId: 'session-7',
  }
  const processRunner = createProcessRunner({})
  const memoryRunner = createMemoryRunner({})
  const read = async (runner: Runner): Promise<RunSnapshot> => {
    const started = runner.start(options)
    let snapshot = await runner.read(started.id)
    while (snapshot.status === 'running') {
      snapshot = await runner.read(started.id, snapshot.version)
    }
    return snapshot
  }
  const expected = await read(processRunner)
  const actual = await read(memoryRunner)
  assert.deepEqual(withoutVersion(actual), withoutVersion(expected))
  assert.equal(actual.sessionId, 'session-7-fork')
  assert.equal(actual.promptId, 'mock-prompt-1')
  assert.equal(actual.messageId, 'mock-reply-mock-prompt-1')
})

void test('rewinds code like the mock CLI', async () => {
  const options = { promptId: 'prompt-1', sessionId: 'session-7' }
  await createMemoryRunner({}).rewindFiles(options)
  const data = { rewindError: 'No file checkpoint found for this message.' }
  const message = 'Failed to rewind: No file checkpoint found for this message.'
  await assert.rejects(createProcessRunner(data).rewindFiles(options), {
    message,
  })
  await assert.rejects(createMemoryRunner(data).rewindFiles(options), {
    message,
  })
})

void test('asks and answers questions like the mock CLI', async () => {
  const questions = [
    { header: 'Color', multiSelect: false, options: [{ label: 'Red' }, { label: 'Green' }], question: 'Which color?' },
    { header: 'Fruits', multiSelect: true, options: [{ label: 'Apple' }, { label: 'Banana' }], question: 'Which fruits?' },
  ]
  const data: MockClaudeData = {
    events: [
      {
        message: { content: [{ id: 'tool-1', input: { questions }, name: 'AskUserQuestion', type: 'tool_use' }], id: 'message-1', role: 'assistant' },
        type: 'assistant',
      },
      {
        request: { input: { questions }, subtype: 'can_use_tool', tool_name: 'AskUserQuestion', tool_use_id: 'tool-1' },
        request_id: 'request-1',
        type: 'control_request',
      },
      {
        request: { input: {}, subtype: 'can_use_tool', tool_use_id: 'tool-2' },
        request_id: 'request-2',
        type: 'control_request',
      },
      { is_error: false, result: 'Done', subtype: 'success', type: 'result' },
    ],
  }
  const answers = { 'Which color?': 'Green', 'Which fruits?': 'Apple, Banana' }
  const run = async (runner: ClaudeRunner | MockClaudeRunner): Promise<RunSnapshot> => {
    const started = runner.start({ prompt: 'Ask me' })
    let snapshot = await runner.read(started.id)
    while (!snapshot.question) {
      snapshot = await runner.read(started.id, snapshot.version)
    }
    assert.deepEqual(snapshot.question.questions, [
      {
        header: 'Color',
        multiSelect: false,
        options: [
          { description: '', label: 'Red' },
          { description: '', label: 'Green' },
        ],
        question: 'Which color?',
      },
      {
        header: 'Fruits',
        multiSelect: true,
        options: [
          { description: '', label: 'Apple' },
          { description: '', label: 'Banana' },
        ],
        question: 'Which fruits?',
      },
    ])
    runner.answerQuestion(started.id, 'request-1', answers)
    while (snapshot.status === 'running') {
      snapshot = await runner.read(started.id, snapshot.version)
    }
    return snapshot
  }
  const processRunner = new ClaudeRunner()
  processRunner.useMockData(data)
  runners.add(processRunner)
  const memoryRunner = createMemoryRunner(data)
  const expected = await run(processRunner)
  const actual = await run(memoryRunner)

  assert.deepEqual(withoutVersion(actual), withoutVersion(expected))
  assert.equal(actual.status, 'completed')
  const results = actual.blocks.flatMap((block) => (block.type === 'tool' ? [[block.status, block.result]] : []))
  assert.deepEqual(results, [
    [
      'done',
      'Your questions have been answered: "Which color?"="Green", "Which fruits?"="Apple, Banana". You can now continue with these answers in mind.',
    ],
  ])
})

void test('stops a run that waits for answers', async () => {
  const runner = createMemoryRunner({
    events: [
      {
        request: {
          input: { questions: [{ options: [{ label: 'A' }], question: 'Q?' }] },
          subtype: 'can_use_tool',
          tool_name: 'AskUserQuestion',
          tool_use_id: 'tool-1',
        },
        request_id: 'request-1',
        type: 'control_request',
      },
    ],
  })
  const started = runner.start({ prompt: 'Ask me' })
  let snapshot = await runner.read(started.id)
  while (!snapshot.question) {
    snapshot = await runner.read(started.id, snapshot.version)
  }

  const stopped = runner.stop(started.id)

  assert.equal(stopped.status, 'stopped')
  assert.equal(stopped.question, null)
  assert.throws(() => runner.answerQuestion(started.id, 'request-1', null), { message: 'The question was already answered.' })
})

void test('reports the model of the init event like the mock CLI', async () => {
  const withoutModel = await assertSameRun({})
  assert.equal(withoutModel.model, '')
  const withModel = await assertSameRun({ defaultModel: 'claude-opus-5-5' })
  assert.equal(withModel.model, 'claude-opus-5-5')
  const runner = createMemoryRunner({ defaultModel: 'claude-opus-5-5' })
  let snapshot = runner.start({ model: 'haiku', prompt: 'Hello' })
  while (snapshot.status === 'running') {
    snapshot = await runner.read(snapshot.id, snapshot.version)
  }
  assert.equal(snapshot.model, 'claude-haiku-5-5')
})

// A Bash command that needs a permission, with the request of `claude -p
// --permission-prompt-tool stdio` 2.1.353 and the output of the command.
const bashPermissionEvents = (id: string, command: string, requestId: string, output: string): readonly unknown[] => [
  {
    message: {
      content: [{ id, input: { command, description: 'Run npm init' }, name: 'Bash', type: 'tool_use' }],
      id: `message-${id}`,
      role: 'assistant',
    },
    type: 'assistant',
  },
  {
    request: {
      description: 'Run npm init',
      input: { command, description: 'Run npm init' },
      permission_suggestions: [
        { behavior: 'allow', destination: 'localSettings', rules: [{ ruleContent: 'npm init *', toolName: 'Bash' }], type: 'addRules' },
      ],
      subtype: 'can_use_tool',
      tool_name: 'Bash',
      tool_use_id: id,
    },
    request_id: requestId,
    type: 'control_request',
  },
  { message: { content: [{ content: output, tool_use_id: id, type: 'tool_result' }], role: 'user' }, type: 'user' },
]

const feedbackResultRegex = /the user said:\nUse pnpm instead\.$/

const getToolResults = (snapshot: Readonly<RunSnapshot>): readonly (readonly string[])[] =>
  snapshot.blocks.flatMap((block) => (block.type === 'tool' ? [[block.status, block.result]] : []))

/**
Answers the permission requests of a run with the given decisions, in order,
and returns the final snapshot with the ids of the requests that were shown.
*/
const answerPermissions = async (
  runner: ClaudeRunner | MockClaudeRunner,
  decisions: readonly (readonly [PermissionDecision, string])[],
): Promise<{ readonly requests: readonly string[]; readonly snapshot: RunSnapshot }> => {
  const started = runner.start({ prompt: 'Run npm init twice' })
  const requests: string[] = []
  let snapshot = await runner.read(started.id)
  while (snapshot.status === 'running') {
    const { permission } = snapshot
    if (permission && !requests.includes(permission.requestId)) {
      requests.push(permission.requestId)
      const [decision, feedback] = decisions[requests.length - 1] || ['deny', '']
      snapshot = runner.answerPermission(started.id, permission.requestId, decision, feedback)
      continue
    }
    snapshot = await runner.read(started.id, snapshot.version)
  }
  return { requests, snapshot }
}

void test('runs later matching commands without asking after "don\'t ask again", like the CLI', async () => {
  const data: MockClaudeData = {
    events: [
      ...bashPermissionEvents('tool-1', 'npm init -y --scope=@a', 'request-1', 'Wrote package.json'),
      ...bashPermissionEvents('tool-2', 'npm init -y --scope=@b', 'request-2', 'Wrote package.json again'),
      { is_error: false, result: 'Done', subtype: 'success', type: 'result' },
    ],
  }
  for (const runner of [createProcessRunner(data), createMemoryRunner(data)]) {
    const { requests, snapshot } = await answerPermissions(runner, [['allowAlways', '']])
    assert.deepEqual(requests, ['request-1'])
    assert.equal(snapshot.status, 'completed')
    assert.deepEqual(getToolResults(snapshot), [
      ['done', 'Wrote package.json'],
      ['done', 'Wrote package.json again'],
    ])
  }
})

void test('asks again for a command that was allowed once', async () => {
  const data: MockClaudeData = {
    events: [
      ...bashPermissionEvents('tool-1', 'npm init -y --scope=@a', 'request-1', 'Wrote package.json'),
      ...bashPermissionEvents('tool-2', 'npm init -y --scope=@b', 'request-2', 'Wrote package.json again'),
      { is_error: false, result: 'Done', subtype: 'success', type: 'result' },
    ],
  }
  for (const runner of [createProcessRunner(data), createMemoryRunner(data)]) {
    const { requests, snapshot } = await answerPermissions(runner, [
      ['allow', ''],
      ['deny', 'Use pnpm instead.'],
    ])
    assert.deepEqual(requests, ['request-1', 'request-2'])
    // The denied command gets the feedback instead of its scripted output.
    const results = getToolResults(snapshot)
    assert.deepEqual(results[0], ['done', 'Wrote package.json'])
    assert.equal(results[1]?.[0], 'error')
    assert.match(results[1]?.[1] || '', feedbackResultRegex)
    assert.equal(results.length, 2)
  }
})
