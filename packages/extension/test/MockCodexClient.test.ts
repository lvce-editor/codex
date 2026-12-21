import { expect, test } from '@jest/globals'
import { createMockCodexClient } from '../src/parts/CreateMockCodexClient/CreateMockCodexClient.ts'

const thread = {
  cliVersion: 'mock-1.0.0',
  createdAt: 1,
  cwd: '/workspace/project-1',
  id: 'thread-1',
  name: 'Session 1',
  preview: 'Task 1',
  status: { type: 'idle' as const },
  turns: [],
  updatedAt: 10,
}

test('lists, starts and stops sessions with mock data', async () => {
  const client = createMockCodexClient({
    threads: [thread, { ...thread, id: 'thread-2', updatedAt: 20 }],
  })

  const sessions = await client.listSessions()
  expect(sessions.map((session) => session.id)).toStrictEqual(['thread-2', 'thread-1'])

  const started = await client.startSession({ cwd: '', prompt: 'Fix it' })
  expect(started.status).toStrictEqual({ activeFlags: [], type: 'active' })
  expect(started.cwd).toBe('/workspace')
  const running = await client.readSession(started.id)
  expect(running.preview).toBe('Fix it')
  expect(running.turns.map((turn) => turn.status)).toStrictEqual(['inProgress'])

  await client.stopSession(started.id)
  const stopped = await client.readSession(started.id)
  expect(stopped.status).toStrictEqual({ type: 'idle' })
  expect(stopped.turns.map((turn) => turn.status)).toStrictEqual(['interrupted'])

  await expect(client.readSession('missing-thread')).rejects.toThrow('Unknown thread: missing-thread')
})

test('limits sessions to the mock page size', async () => {
  const client = createMockCodexClient({
    pageSize: 1,
    threads: [thread, { ...thread, id: 'thread-2', updatedAt: 20 }],
  })
  const sessions = await client.listSessions()
  expect(sessions.map((session) => session.id)).toStrictEqual(['thread-2'])
})

test('reads mock models, settings and rate limits', async () => {
  const client = createMockCodexClient({})
  const models = await client.listModels()
  expect(models.map((model) => model.id)).toStrictEqual(['mock-codex'])
  expect(await client.readSettings('')).toStrictEqual({
    approvalPolicy: 'never',
    approvalsReviewer: null,
    model: 'mock-codex',
    reasoningEffort: null,
    sandboxMode: 'danger-full-access',
  })
  await expect(client.readRateLimits()).rejects.toThrow('Rate limits are unavailable for this account')

  const limited = createMockCodexClient({
    rateLimits: {
      limitName: null,
      primary: { resetsAt: null, usedPercent: 16, windowDurationMins: 1440 },
      secondary: null,
    },
  })
  const rateLimits = await limited.readRateLimits()
  expect(rateLimits.primary?.usedPercent).toBe(16)
})

test('keeps the model and effort of a started session', async () => {
  const client = createMockCodexClient({})
  const started = await client.startSession({
    cwd: '/workspace/project',
    effort: 'high',
    model: 'mock-codex',
    prompt: 'Fix it',
  })
  const thread = await client.readSession(started.id)
  expect(thread.cwd).toBe('/workspace/project')
  expect(thread.turns[0]).toMatchObject({
    mockEffort: 'high',
    mockModel: 'mock-codex',
  })
})

test('keeps the access settings of a started session', async () => {
  const client = createMockCodexClient({})
  const started = await client.startSession({
    approvalPolicy: 'on-request',
    approvalsReviewer: 'auto_review',
    cwd: '/workspace/project',
    prompt: 'Fix it',
    sandbox: 'workspace-write',
  })
  const thread = await client.readSession(started.id)
  expect(thread).toMatchObject({
    mockApprovalPolicy: 'on-request',
    mockApprovalsReviewer: 'auto_review',
    mockSandbox: 'workspace-write',
  })
})
