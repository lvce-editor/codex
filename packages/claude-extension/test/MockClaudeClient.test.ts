import { expect, test } from '@jest/globals'
import { createMockClaudeClient } from '../src/parts/MockClaudeClient/MockClaudeClient.ts'

test('answers prompts with mock data in the extension worker', async () => {
  const client = createMockClaudeClient({ chunks: ['Hi ', 'there'] })
  const started = await client.startRun({
    cwd: '',
    prompt: 'Hello',
    sessionId: '',
  })
  let snapshot = await client.readRun(started.id, -1)
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(started.id, snapshot.version)
  }

  expect(snapshot.status).toBe('completed')
  expect(snapshot.output).toBe('Hi there')
  expect(await client.getAccount()).toStrictEqual({
    authMethod: 'claude.ai',
    email: 'user@example.com',
    error: '',
    installed: true,
    loggedIn: true,
    organization: "user@example.com's Organization",
    subscriptionType: 'pro',
  })
  await client.dispose()
})

test('reads the plan usage of the /usage command with mock data', async () => {
  const client = createMockClaudeClient({ usageText: 'Current session: 5% used · resets 1:50pm (UTC)' })
  const report = await client.getUsage({ cwd: '' })
  expect(report.error).toBe('')
  expect(report.limits).toStrictEqual([{ detail: '', name: 'Current session', percent: 5, resetsAt: '1:50pm (UTC)' }])

  const failed = await createMockClaudeClient({ usageError: 'Not logged in' }).getUsage({ cwd: '' })
  expect(failed.error).toBe('Not logged in')
  await client.dispose()
})

test('reports a failed mock CLI run', async () => {
  const client = createMockClaudeClient({
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })
  const started = await client.startRun({
    cwd: '',
    prompt: 'Hello',
    sessionId: '',
  })
  let snapshot = await client.readRun(started.id, -1)
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(started.id, snapshot.version)
  }

  expect(snapshot.status).toBe('failed')
  expect(snapshot.error).toBe('Claude Code process exited with code 1.')
  expect(snapshot.errorDetail).toBe('Invalid API key')
  expect(snapshot.errorKind).toBe('exitCode')
})

test('stops a running mock prompt', async () => {
  const client = createMockClaudeClient({ hang: true })
  const started = await client.startRun({
    cwd: '',
    prompt: 'Hello',
    sessionId: '',
  })
  const stopped = await client.stopRun(started.id)
  expect(stopped.status).toBe('stopped')
})

test('forks a mock session up to a message', async () => {
  const client = createMockClaudeClient({ sessionId: 'session-42' })
  const first = await client.startRun({
    cwd: '',
    prompt: 'First',
    sessionId: '',
  })
  let snapshot = await client.readRun(first.id, -1)
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(first.id, snapshot.version)
  }
  expect(first.promptId).toBe('mock-prompt-1')
  expect(snapshot.messageId).toBe('mock-reply-mock-prompt-1')
  const messageId = snapshot.messageId || ''

  const forked = await client.startRun({
    cwd: '',
    forkSession: true,
    prompt: 'Again',
    resumeSessionAt: messageId,
    sessionId: snapshot.sessionId,
  })
  snapshot = await client.readRun(forked.id, -1)
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(forked.id, snapshot.version)
  }
  expect(snapshot.sessionId).toBe('session-42-fork')
  expect(snapshot.output).toBe('[forked session-42 at mock-reply-mock-prompt-1] Mock Claude received: Again')
})

test('rewinds mock code or reports why it cannot', async () => {
  const options = { cwd: '', promptId: 'mock-prompt-1', sessionId: 'session' }
  await createMockClaudeClient({}).rewindFiles(options)
  await expect(
    createMockClaudeClient({
      rewindError: 'No file checkpoint found for this message.',
    }).rewindFiles(options),
  ).rejects.toThrow('Failed to rewind: No file checkpoint found for this message.')
})

test('lists and reads saved mock sessions', async () => {
  const client = createMockClaudeClient({
    sessions: [
      {
        ageMs: 60_000,
        lines: [
          {
            message: { content: 'Saved prompt', role: 'user' },
            parentUuid: null,
            type: 'user',
            uuid: 'prompt-1',
          },
          {
            message: {
              content: [{ text: 'Saved reply', type: 'text' }],
              id: 'message-1',
              role: 'assistant',
            },
            parentUuid: 'prompt-1',
            type: 'assistant',
            uuid: 'reply-1',
          },
        ],
        sessionId: 'saved-session',
      },
    ],
  })

  expect(await client.listSessions('')).toStrictEqual([{ ageMs: 60_000, sessionId: 'saved-session', title: 'Saved prompt' }])
  // The saved session has no generated title, so the view shows its first prompt.
  expect(await client.getSessionTitle('', 'saved-session')).toBe('')
  const [entry] = await client.readSession('', 'saved-session')
  expect(entry).toStrictEqual(
    expect.objectContaining({
      messageId: 'reply-1',
      output: 'Saved reply',
      prompt: 'Saved prompt',
      promptId: 'prompt-1',
      sessionId: 'saved-session',
      status: 'completed',
    }),
  )
  await client.dispose()
})

test('lists the commands of the mock CLI', async () => {
  const client = createMockClaudeClient({
    commands: [{ argumentHint: '', description: 'Review a pull request (user)', descriptionEnding: ' (user)', name: 'review-pr', source: 'user' }],
  })
  expect(await client.listCommands({ cwd: '' })).toStrictEqual({
    commands: [{ aliases: [], argumentHint: '', description: 'Review a pull request', name: 'review-pr', source: 'user' }],
    error: '',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
  expect(await createMockClaudeClient({}).listCommands({ cwd: '' })).toStrictEqual({
    commands: [],
    error: '',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
  expect(await createMockClaudeClient({ commandsError: 'Not logged in' }).listCommands({ cwd: '' })).toStrictEqual({
    commands: [],
    error: 'Not logged in',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
  await client.dispose()
})

test('asks the questions of the AskUserQuestion tool with mock data', async () => {
  const input = { questions: [{ header: '', multiSelect: false, options: [{ label: 'Red' }, { label: 'Green' }], question: 'Which color?' }] }
  const client = createMockClaudeClient({
    events: [
      {
        message: { content: [{ id: 'tool-1', input, name: 'AskUserQuestion', type: 'tool_use' }], id: 'message-1', role: 'assistant' },
        type: 'assistant',
      },
      {
        request: { input, subtype: 'can_use_tool', tool_name: 'AskUserQuestion', tool_use_id: 'tool-1' },
        request_id: 'request-1',
        type: 'control_request',
      },
      { is_error: false, result: 'Green', subtype: 'success', type: 'result' },
    ],
  })
  const started = await client.startRun({ cwd: '', prompt: 'Ask me', sessionId: '' })
  let snapshot = await client.readRun(started.id, -1)
  while (!snapshot.question) {
    snapshot = await client.readRun(started.id, snapshot.version)
  }
  expect(snapshot.question.requestId).toBe('request-1')

  await client.answerQuestion(started.id, 'request-1', { 'Which color?': 'Green' })
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(started.id, snapshot.version)
  }

  expect(snapshot.status).toBe('completed')
  expect(snapshot.question).toBeNull()
  expect(snapshot.blocks).toStrictEqual([
    expect.objectContaining({
      name: 'AskUserQuestion',
      result: 'Your questions have been answered: "Which color?"="Green". You can now continue with these answers in mind.',
      status: 'done',
    }),
  ])
  await client.dispose()
})

test('asks to approve the plan of the ExitPlanMode tool with mock data', async () => {
  const input = { plan: '# Plan\n\n- Add multiply' }
  const client = createMockClaudeClient({
    events: [
      {
        message: { content: [{ id: 'tool-1', input, name: 'ExitPlanMode', type: 'tool_use' }], id: 'message-1', role: 'assistant' },
        type: 'assistant',
      },
      {
        request: { input, subtype: 'can_use_tool', tool_name: 'ExitPlanMode', tool_use_id: 'tool-1' },
        request_id: 'request-1',
        type: 'control_request',
      },
      { is_error: false, result: 'Done', subtype: 'success', type: 'result' },
    ],
  })
  const started = await client.startRun({ cwd: '', permissionMode: 'plan', prompt: 'Plan it', sessionId: '' })
  let snapshot = await client.readRun(started.id, -1)
  while (!snapshot.plan) {
    snapshot = await client.readRun(started.id, snapshot.version)
  }
  expect(snapshot.plan).toStrictEqual({ plan: input.plan, planFilePath: '', requestId: 'request-1', toolUseId: 'tool-1' })

  await client.answerPlan(started.id, 'request-1', { kind: 'accept', permissionMode: 'auto' })
  while (snapshot.status === 'running') {
    snapshot = await client.readRun(started.id, snapshot.version)
  }

  expect(snapshot.status).toBe('completed')
  expect(snapshot.plan).toBeNull()
  expect(snapshot.blocks).toStrictEqual([
    expect.objectContaining({
      name: 'ExitPlanMode',
      result: 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable',
      status: 'done',
    }),
  ])
  await client.dispose()
})

test('logs the mock account out, or keeps it when the logout fails', async () => {
  const client = createMockClaudeClient({})
  expect(await client.logout()).toStrictEqual({ error: '' })
  const account = await client.getAccount()
  expect(account.loggedIn).toBe(false)

  const failing = createMockClaudeClient({ logout: { exitCode: 1, stderr: 'Failed to remove credentials' } })
  expect(await failing.logout()).toStrictEqual({ error: 'Failed to remove credentials' })
  const kept = await failing.getAccount()
  expect(kept.loggedIn).toBe(true)
  expect(await failing.getLogs()).toBe('Failed to remove credentials')
  await client.dispose()
  await failing.dispose()
})
