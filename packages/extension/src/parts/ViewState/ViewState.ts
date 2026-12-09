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

export interface AccessMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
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
  accessMenu: AccessMenuState
  composerFocused: boolean
  cwd: string
  error: string
  loading: boolean
  mode: 'detail' | 'list' | 'new'
  models: readonly CodexModel[]
  notice: string
  prompt: string
  recentChats: RecentChatsState
  selectedAccess: string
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
  accessMenu: { selectedIndex: 0, visible: false },
  composerFocused: false,
  cwd: '',
  error: '',
  loading: true,
  mode: 'list',
  models: [],
  notice: '',
  prompt: '',
  recentChats: { filter: '', selectedIndex: -1, visible: false },
  selectedAccess: '',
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
