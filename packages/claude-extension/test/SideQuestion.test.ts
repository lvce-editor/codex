import { expect, test } from '@jest/globals'
import type { ClaudeClient } from '../src/parts/ClaudeClient/ClaudeClient.ts'
import type { ClaudeEntry, RunSnapshot, StartRunOptions } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { findPromptCommand } from '../src/parts/FindPromptCommand/FindPromptCommand.ts'
import { getCliMenuItems } from '../src/parts/GetCliMenuItems/GetCliMenuItems.ts'
import { getSideQuestionPrompt } from '../src/parts/GetSideQuestionPrompt/GetSideQuestionPrompt.ts'
import { getSideQuestionSource } from '../src/parts/GetSideQuestionSource/GetSideQuestionSource.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { renderSideQuestion } from '../src/parts/RenderSideQuestion/RenderSideQuestion.ts'
import { runSideQuestion, sideQuestionStartTimeoutMessage } from '../src/parts/RunSideQuestion/RunSideQuestion.ts'
import { dismissSideQuestionName, sideQuestionToolDeniedMessage, startSideQuestion } from '../src/parts/SideQuestion/SideQuestion.ts'

const entry = (id: string, overrides: Partial<ClaudeEntry> = {}): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: `Prompt ${id}`,
  rateLimit: null,
  status: 'completed',
  ...overrides,
})

const snapshot = (overrides: Partial<RunSnapshot> = {}): RunSnapshot => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-9',
  output: '',
  permission: null,
  plan: null,
  question: null,
  rateLimit: null,
  sessionId: 'side-session',
  status: 'running',
  version: 0,
  ...overrides,
})

interface FakeClient {
  readonly calls: string[]
  readonly client: ClaudeClient
  readonly started: StartRunOptions[]
}

// A client whose run answers with the given snapshots, one per readRun.
const createFakeClient = (first: Readonly<Promise<RunSnapshot>>, next: readonly RunSnapshot[] = []): FakeClient => {
  const calls: string[] = []
  const started: StartRunOptions[] = []
  const pending = [...next]
  const client = {
    async answerPermission(runId: string, requestId: string, decision: string, feedback = ''): Promise<RunSnapshot> {
      calls.push(`answerPermission ${runId} ${requestId} ${decision} ${feedback}`)
      return snapshot()
    },
    async answerPlan(runId: string, requestId: string): Promise<RunSnapshot> {
      calls.push(`answerPlan ${runId} ${requestId}`)
      return snapshot()
    },
    async answerQuestion(runId: string, requestId: string, answers: unknown): Promise<RunSnapshot> {
      calls.push(`answerQuestion ${runId} ${requestId} ${String(answers)}`)
      return snapshot()
    },
    async endSession(sessionId: string): Promise<void> {
      calls.push(`endSession ${sessionId}`)
    },
    async readRun(runId: string, afterVersion: number): Promise<RunSnapshot> {
      calls.push(`readRun ${runId} ${afterVersion}`)
      const result = pending.shift()
      if (!result) {
        throw new Error('No more snapshots')
      }
      return result
    },
    async startRun(options: StartRunOptions): Promise<RunSnapshot> {
      started.push(options)
      return first
    },
    async stopRun(runId: string): Promise<RunSnapshot> {
      calls.push(`stopRun ${runId}`)
      return snapshot({ status: 'stopped' })
    },
  } as unknown as ClaudeClient
  return { calls, client, started }
}

test('reads the question of a /btw prompt', () => {
  expect(getSideQuestionPrompt('/btw what is 2+2')).toBe('what is 2+2')
  expect(getSideQuestionPrompt('  /btw   what is\n2+2  ')).toBe('what is\n2+2')
  expect(getSideQuestionPrompt('/btw')).toBe('')
  expect(getSideQuestionPrompt('/btw ')).toBe('')
  expect(getSideQuestionPrompt('/btw-x what')).toBeUndefined()
  expect(getSideQuestionPrompt('hello /btw what')).toBeUndefined()
  expect(getSideQuestionPrompt('/fork')).toBeUndefined()
})

test('continues the conversation after the latest answer with ids', () => {
  expect(getSideQuestionSource([])).toBeNull()
  expect(getSideQuestionSource([entry('run-1')])).toBeNull()
  const entries = [
    entry('run-1', { messageId: 'message-1', sessionId: 'session-1' }),
    entry('run-2', { messageId: 'message-2', sessionId: 'session-1' }),
    entry('run-3', { status: 'running' }),
  ]
  expect(getSideQuestionSource(entries)).toStrictEqual({ messageId: 'message-2', sessionId: 'session-1' })
})

const getMenuIds = (prompt: string): readonly string[] => getSlashMenuItems({ ...createInitialState(), prompt }).map((item) => item.id)

test('lists /fork and /btw in the menu only for a typed query', () => {
  expect(getMenuIds('/')).not.toContain('forkSession')
  expect(getMenuIds('/')).not.toContain('sideQuestion')
  expect(getMenuIds('/fork')).toStrictEqual(['forkSession'])
  expect(getMenuIds('/bt')).toStrictEqual(['sideQuestion'])
  expect(getMenuIds('/btw')).toStrictEqual(['sideQuestion'])
})

test('runs /fork and /btw as actions instead of sending them to the CLI', () => {
  expect(findPromptCommand('/fork')?.id).toBe('forkSession')
  expect(findPromptCommand('/btw')?.id).toBe('sideQuestion')
  const commands = ['fork', 'btw', 'compact'].map((name) => ({ aliases: [], argumentHint: '', description: '', name, source: '' }))
  expect(getCliMenuItems(commands, '').map((item) => item.id)).toStrictEqual(['cli:compact'])
})

test('follows a side question until it ends and ends its session', async () => {
  const { calls, client, started } = createFakeClient(Promise.resolve(snapshot({ sessionId: '' })), [
    snapshot({ blocks: [{ text: '4', type: 'text' }], version: 1 }),
    snapshot({ blocks: [{ text: '4', type: 'text' }], status: 'completed', version: 2 }),
  ])
  const statuses: string[] = []
  await runSideQuestion({
    client,
    isCurrent: () => true,
    onSnapshot: (value) => {
      statuses.push(value.status)
    },
    options: { cwd: '/repo', noSessionPersistence: true, prompt: 'what is 2+2', sessionId: '' },
    startTimeout: 1000,
  })
  expect(started).toStrictEqual([{ cwd: '/repo', noSessionPersistence: true, prompt: 'what is 2+2', sessionId: '' }])
  expect(statuses).toStrictEqual(['running', 'running', 'completed'])
  expect(calls).toStrictEqual(['readRun run-9 0', 'readRun run-9 1', 'endSession side-session'])
})

test('declines a permission, a plan and a question of a side question once', async () => {
  const permission = { description: '', filePath: '', input: {}, requestId: 'permission-1', suggestions: [], toolName: 'Bash', toolUseId: 'tool-1' }
  const plan = { plan: '', planFilePath: '', requestId: 'plan-1' }
  const question = { questions: [], requestId: 'question-1' }
  const waiting = snapshot({ permission, plan, question } as unknown as Partial<RunSnapshot>)
  const { calls, client } = createFakeClient(Promise.resolve(waiting), [{ ...waiting, version: 1 }, snapshot({ status: 'completed', version: 2 })])
  await runSideQuestion({
    client,
    isCurrent: () => true,
    onSnapshot: () => {},
    options: { cwd: '/repo', prompt: 'Run ls', sessionId: '' },
    startTimeout: 1000,
  })
  expect(calls).toStrictEqual([
    `answerPermission run-9 permission-1 deny ${sideQuestionToolDeniedMessage}`,
    'answerPlan run-9 plan-1',
    'answerQuestion run-9 question-1 null',
    'readRun run-9 0',
    'readRun run-9 1',
    'endSession side-session',
  ])
})

test('stops a side question that was dismissed', async () => {
  let current = true
  const { calls, client } = createFakeClient(Promise.resolve(snapshot()), [snapshot({ version: 1 })])
  const snapshots: RunSnapshot[] = []
  await runSideQuestion({
    client,
    isCurrent: () => current,
    onSnapshot: (value) => {
      snapshots.push(value)
      current = false
    },
    options: { cwd: '/repo', prompt: 'what is 2+2', sessionId: '' },
    startTimeout: 1000,
  })
  expect(snapshots).toHaveLength(1)
  expect(calls).toStrictEqual(['readRun run-9 0', 'stopRun run-9', 'endSession side-session'])
})

test('ends the session when a side question cannot be read', async () => {
  const { calls, client } = createFakeClient(Promise.resolve(snapshot()))
  await expect(
    runSideQuestion({
      client,
      isCurrent: () => true,
      onSnapshot: () => {},
      options: { cwd: '/repo', prompt: 'what is 2+2', sessionId: '' },
      startTimeout: 1000,
    }),
  ).rejects.toThrow('No more snapshots')
  expect(calls).toStrictEqual(['readRun run-9 0', 'endSession side-session'])
})

test('gives up on a side question whose start does not answer', async () => {
  const { client } = createFakeClient(new Promise<RunSnapshot>(() => {}))
  await expect(
    runSideQuestion({
      client,
      isCurrent: () => true,
      onSnapshot: () => {},
      options: { cwd: '/repo', prompt: 'what is 2+2', sessionId: '' },
      startTimeout: 1,
    }),
  ).rejects.toThrow(sideQuestionStartTimeoutMessage)
})

test('renders the side question card with its answer and a dismiss button', () => {
  expect(renderSideQuestion(null)).toStrictEqual([])
  const running = renderSideQuestion(startSideQuestion('what is 2+2'))
  expect(JSON.stringify(running)).toContain('Thinking…')
  expect(JSON.stringify(running)).toContain('ClaudeSideQuestionRunning')
  const answered = renderSideQuestion({ ...startSideQuestion('what is 2+2'), answer: '**4**', status: 'completed' })
  const text = JSON.stringify(answered)
  expect(text).toContain('ClaudeSideQuestionAnswer')
  expect(text).toContain('what is 2+2')
  expect(text).toContain(dismissSideQuestionName)
  expect(text).not.toContain('Thinking…')
  const failed = JSON.stringify(
    renderSideQuestion({ ...startSideQuestion('what is 2+2'), error: 'Claude Code exited with code 1.', status: 'failed' }),
  )
  expect(failed).toContain('ClaudeSideQuestionError')
  expect(failed).toContain('Claude Code exited with code 1.')
})
