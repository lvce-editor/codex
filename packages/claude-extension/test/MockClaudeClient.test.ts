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
  expect(await client.getAccount()).toEqual({
    authMethod: 'claude.ai',
    error: '',
    installed: true,
    loggedIn: true,
    subscriptionType: 'pro',
  })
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
  expect(snapshot.error).toBe('Invalid API key')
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
