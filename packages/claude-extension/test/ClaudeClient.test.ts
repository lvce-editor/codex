import { expect, jest, test } from '@jest/globals'
import { createClaudeClient } from '../src/parts/ClaudeClient/ClaudeClient.ts'

test('uses the declared node rpc for prompt runs', async () => {
  const invoke = jest.fn(
    async (_method: string, ..._params: readonly unknown[]) => ({}),
  )
  const dispose = jest.fn(async () => {})
  const client = await createClaudeClient({
    createRpc: async () => ({ dispose, invoke }),
    executable: '/usr/local/bin/claude',
  })

  await client.startRun({ cwd: '/workspace', prompt: 'Hi', sessionId: '' })
  await client.readRun('run-1', 3)
  await client.stopRun('run-1')
  await client.getAccount()
  await client.dispose()

  expect(invoke).toHaveBeenNthCalledWith(1, 'Claude.configure', {
    executable: '/usr/local/bin/claude',
  })
  expect(invoke).toHaveBeenCalledWith('Claude.startRun', {
    cwd: '/workspace',
    prompt: 'Hi',
    sessionId: '',
  })
  expect(invoke).toHaveBeenCalledWith('Claude.readRun', 'run-1', 3)
  expect(invoke).toHaveBeenCalledWith('Claude.stopRun', 'run-1')
  expect(invoke).toHaveBeenCalledWith('Claude.getAccount')
  expect(dispose).toHaveBeenCalledTimes(1)
})

test('configures the mock Claude CLI through the node rpc', async () => {
  const invoke = jest.fn(async (..._params: readonly unknown[]) => undefined)
  await createClaudeClient({
    createRpc: async (): Promise<{
      readonly dispose: () => Promise<void>
      readonly invoke: typeof invoke
    }> => ({ dispose: async (): Promise<void> => {}, invoke }),
    mockData: { chunks: ['Hello'] },
  })

  expect(invoke).toHaveBeenCalledWith('Claude.test.useMockData', {
    chunks: ['Hello'],
  })
})
