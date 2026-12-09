import type {
  CodexModel,
  CodexSettings,
  CodexThread,
  RateLimits,
} from '../CodexTypes/CodexTypes.ts'

export type SlashSubmenu = '' | 'model' | 'reasoning'

export interface SlashMenuState {
  readonly dismissedPrompt: string
  readonly selectedIndex: number
  readonly submenu: SlashSubmenu
}

export interface RecentChatsState {
  readonly filter: string
  readonly selectedIndex: number
  readonly visible: boolean
}

export interface StatusPanelState {
  readonly error: string
  readonly loading: boolean
  readonly rateLimits: RateLimits | undefined
  readonly visible: boolean
}

export interface CodexViewState {
  composerFocused: boolean
  cwd: string
  error: string
  loading: boolean
  mode: 'detail' | 'list' | 'new'
  models: readonly CodexModel[]
  notice: string
  prompt: string
  recentChats: RecentChatsState
  selectedEffort: string
  selectedModel: string
  selectedSession: CodexThread | undefined
  sessions: readonly CodexThread[]
  settings: CodexSettings | undefined
  showAllSessions: boolean
  slashMenu: SlashMenuState
  starting: boolean
  statusPanel: StatusPanelState
  stoppingThreadId: string
}

export const createInitialState = (): CodexViewState => ({
  composerFocused: false,
  cwd: '',
  error: '',
  loading: true,
  mode: 'list',
  models: [],
  notice: '',
  prompt: '',
  recentChats: { filter: '', selectedIndex: -1, visible: false },
  selectedEffort: '',
  selectedModel: '',
  selectedSession: undefined,
  sessions: [],
  settings: undefined,
  showAllSessions: false,
  slashMenu: { dismissedPrompt: '', selectedIndex: 0, submenu: '' },
  starting: false,
  statusPanel: {
    error: '',
    loading: false,
    rateLimits: undefined,
    visible: false,
  },
  stoppingThreadId: '',
})
