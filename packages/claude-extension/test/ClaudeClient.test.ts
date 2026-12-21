import { expect, jest, test } from '@jest/globals'
import type { TerminalExecution } from '../src/parts/RunInTerminal/RunInTerminal.ts'
import { createClaudeClient } from '../src/parts/CreateClaudeClient/CreateClaudeClient.ts'

test('uses the declared node rpc for prompt runs', async () => {
  const invoke = jest.fn(async (_method: string, ..._params: readonly unknown[]) => ({}))
  const dispose = jest.fn(async () => {})
  const client = await createClaudeClient({
    createRpc: async () => ({ dispose, invoke }),
    executable: '/usr/local/bin/claude',
  })

  await client.startRun({ cwd: '/workspace', prompt: 'Hi', sessionId: '' })
  await client.readRun('run-1', 3)
  await client.stopRun('run-1')
  await client.endSession('session-1')
  await client.getAccount()
  await client.listFiles('/workspace')
  await client.listFiles('/workspace', { respectGitIgnore: false })
  await client.rewindFiles({
    cwd: '/workspace',
    promptId: 'prompt-1',
    sessionId: 'session-1',
  })
  await client.listSessions('remote-ssh://user@example.com/home/user/app')
  await client.readSession('/workspace', 'session-1', {
    environmentVariables: { CLAUDE_CONFIG_DIR: '/config' },
  })
  await client.getSessionTitle('/workspace', 'session-1')
  await client.generateSessionTitle('/workspace', 'Fix the login button')
  await client.logout()
  await client.getLogs()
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
  expect(invoke).toHaveBeenCalledWith('Claude.endSession', 'session-1')
  expect(invoke).toHaveBeenCalledWith('Claude.getAccount')
  expect(invoke).toHaveBeenCalledWith('Claude.listFiles', '/workspace', {})
  expect(invoke).toHaveBeenCalledWith('Claude.listFiles', '/workspace', {
    respectGitIgnore: false,
  })
  expect(invoke).toHaveBeenCalledWith('Claude.rewindFiles', {
    cwd: '/workspace',
    promptId: 'prompt-1',
    sessionId: 'session-1',
  })
  expect(invoke).toHaveBeenCalledWith('Claude.listSessions', 'remote-ssh://user@example.com/home/user/app', {})
  expect(invoke).toHaveBeenCalledWith('Claude.readSession', '/workspace', 'session-1', { environmentVariables: { CLAUDE_CONFIG_DIR: '/config' } })
  expect(invoke).toHaveBeenCalledWith('Claude.getSessionTitle', '/workspace', 'session-1', {})
  expect(invoke).toHaveBeenCalledWith('Claude.generateSessionTitle', '/workspace', 'Fix the login button', {})
  expect(invoke).toHaveBeenCalledWith('Claude.logout')
  expect(invoke).toHaveBeenCalledWith('Claude.getLogs')
  expect(dispose).toHaveBeenCalledTimes(1)
})

test('runs claude auth login in an integrated terminal', async () => {
  const invoke = jest.fn(async (_method: string, ..._params: readonly unknown[]) => ({}))
  const runInTerminal = jest.fn(async (_execution: Readonly<TerminalExecution>) => {})
  const client = await createClaudeClient({
    createRpc: async () => ({ dispose: async (): Promise<void> => {}, invoke }),
    executable: '/usr/local/bin/claude',
    runInTerminal,
  })

  expect(await client.login({ cwd: '/workspace', method: 'console' })).toStrictEqual({ error: '', finished: false })
  expect(runInTerminal).toHaveBeenCalledWith({ args: ['auth', 'login', '--console'], command: '/usr/local/bin/claude', cwd: '/workspace' })

  // The terminal needs a folder to start in.
  const withoutFolder = await client.login({ cwd: '', method: 'subscription' })
  expect(withoutFolder.finished).toBe(true)
  expect(withoutFolder.error).toContain('claude auth login')
  expect(runInTerminal).toHaveBeenCalledTimes(1)
})

test('does not start the node process for a virtual workspace', async () => {
  const createRpc = jest.fn(async () => ({
    dispose: async (): Promise<void> => {},
    invoke: async (): Promise<unknown> => ({}),
  }))

  await expect(
    createClaudeClient({
      createRpc,
      executable: 'claude',
      workspaceUri: 'memfs:///workspace',
    }),
  ).rejects.toMatchObject({
    code: 'CLAUDE_UNSUPPORTED_WORKSPACE',
    message: 'Claude Code does not support memfs:// workspaces',
  })
  expect(createRpc).not.toHaveBeenCalled()
})

test('starts the node process for local and remote workspaces', async () => {
  const createRpc = jest.fn(async () => ({
    dispose: async (): Promise<void> => {},
    invoke: async (): Promise<unknown> => ({}),
  }))

  await createClaudeClient({
    createRpc,
    executable: 'claude',
    workspaceUri: 'file:///home/user/project',
  })
  await createClaudeClient({
    createRpc,
    executable: 'claude',
    workspaceUri: 'remote-ssh://user@example.com/home/user/project',
  })

  expect(createRpc).toHaveBeenCalledTimes(2)
})

test('reports a remote connection failure from the node process', async () => {
  await expect(
    createClaudeClient({
      createRpc: async () => {
        throw new Error('Remote SSH process connection closed before opening')
      },
      executable: 'claude',
      workspaceUri: 'remote-ssh://user@example.com/home/user/project',
    }),
  ).rejects.toThrow('Remote SSH process connection closed before opening')
})
