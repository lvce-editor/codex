import type { TestApi } from '@lvce-editor/test-with-playwright'

type Command = TestApi['Command']

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

const getViewUid = async (Command: Command): Promise<number> => {
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const components = (await Command.execute('ComponentState.getComponents')) as readonly ComponentInfo[]
  const component = components.find((item) => item.moduleId === 'ExtensionView')
  if (!component) {
    throw new Error('Expected Codex extension view')
  }
  return component.uid
}

export const setPrompt = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'prompt', value)
}

export const setRecentChatsFilter = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'recentChatsFilter', value)
}

export const focusComposer = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', 'prompt')
}

export const clickButton = async (Command: Command, name: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleClick', name)
}

export interface MockRateLimitWindow {
  readonly resetsAt: number | null
  readonly usedPercent: number
  readonly windowDurationMins: number | null
}

export interface MockRateLimits {
  readonly limitName: string | null
  readonly primary: MockRateLimitWindow | null
  readonly secondary: MockRateLimitWindow | null
}

export interface MockOptions {
  readonly config?: Readonly<Record<string, unknown>>
  readonly listDelayMs?: number
  readonly models?: readonly unknown[]
  readonly pageSize?: number
  readonly rateLimits?: MockRateLimits | null
  readonly waitForData?: boolean
}

export const mockRateLimits: MockRateLimits = {
  limitName: null,
  primary: { resetsAt: null, usedPercent: 16, windowDurationMins: 1440 },
  secondary: { resetsAt: null, usedPercent: 40, windowDurationMins: 10_080 },
}

export type MockStatus =
  | { readonly type: 'idle' | 'notLoaded' | 'systemError' }
  | {
      readonly activeFlags: readonly ('waitingOnApproval' | 'waitingOnUserInput')[]
      readonly type: 'active'
    }

export interface MockThread {
  readonly cliVersion: string
  readonly createdAt: number
  readonly cwd: string
  readonly id: string
  readonly name: string | null
  readonly preview: string
  readonly status: MockStatus
  readonly turns: readonly MockTurn[]
  readonly updatedAt: number
}

export interface MockTurn {
  readonly completedAt: number | null
  readonly error: { readonly message?: string } | null
  readonly id: string
  readonly items: readonly unknown[]
  readonly startedAt: number | null
  readonly status: 'completed' | 'failed' | 'inProgress' | 'interrupted'
}

export const activeStatus: MockStatus = { activeFlags: [], type: 'active' }
const finishedStatus: MockStatus = { type: 'idle' }

export const createSession = (number: number, status: MockStatus = finishedStatus): MockThread => ({
  cliVersion: 'mock-1.0.0',
  createdAt: 1_700_000_000 + number,
  cwd: `/workspace/project-${number}`,
  id: `thread-${number}`,
  name: `Session ${number}`,
  preview: `Task ${number}`,
  status,
  turns:
    status.type === 'active'
      ? [
          {
            completedAt: null,
            error: null,
            id: `turn-${number}`,
            items: [
              {
                content: [{ text: `Task ${number}`, type: 'text' }],
                id: `user-${number}`,
                type: 'userMessage',
              },
            ],
            startedAt: 1_700_000_001 + number,
            status: 'inProgress',
          },
        ]
      : [],
  updatedAt: 1_700_000_010 + number,
})

const daySeconds = 86_400

/**
A session that was last updated the given number of days ago, for checking
the relative times of the recent chats picker.
*/
export const createSessionUpdatedDaysAgo = (number: number, name: string, daysAgo: number, status: MockStatus = finishedStatus): MockThread => ({
  ...createSession(number, status),
  name,
  preview: name,
  // eslint-disable-next-line e2e/no-nondeterministic-values -- the picker computes relative times against the real clock
  updatedAt: Math.floor(Date.now() / 1000) - daysAgo * daySeconds,
})

export const createSessions = (count: number, status: MockStatus = finishedStatus): readonly MockThread[] =>
  Array.from({ length: count }, (_, index) => createSession(index + 1, status))

export const useMockDataAndShowCodex = async (
  Command: Command,
  threads: readonly MockThread[],
  options: Readonly<MockOptions> = {},
): Promise<void> => {
  const { waitForData = true, ...mockOptions } = options
  await Command.executeExtensionCommand('codex.show', {
    ...mockOptions,
    threads,
  })
  if (waitForData) {
    await Command.executeExtensionCommand('codex.refresh')
  }
}
