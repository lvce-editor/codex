import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import {
  getWorkspaceFolder,
  type ViewContext,
  type ViewEvent,
  type VirtualDomViewInstance,
} from '@lvce-editor/api'
import type { CodexClient } from '../CodexClient/CodexClient.ts'
import { createCodexClient } from '../CreateCodexClient/CreateCodexClient.ts'
import { findAccessMode } from '../FindAccessMode/FindAccessMode.ts'
import { findSlashCommand } from '../FindSlashCommand/FindSlashCommand.ts'
import { getAccessSessionOptions } from '../GetAccessSessionOptions/GetAccessSessionOptions.ts'
import { getCurrentModelId } from '../GetCurrentModelId/GetCurrentModelId.ts'
import { getErrorMessage } from '../GetErrorMessage/GetErrorMessage.ts'
import { getInitialAccessIndex } from '../GetInitialAccessIndex/GetInitialAccessIndex.ts'
import { getRecentChatToOpen } from '../GetRecentChatToOpen/GetRecentChatToOpen.ts'
import { getRefreshInterval } from '../GetRefreshInterval/GetRefreshInterval.ts'
import { getSelectedAccessModeId } from '../GetSelectedAccessModeId/GetSelectedAccessModeId.ts'
import { getSelectedIndex } from '../GetSelectedIndex/GetSelectedIndex.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSubmenuSelectedIndex } from '../GetSubmenuSelectedIndex/GetSubmenuSelectedIndex.ts'
import { isRecentChatsOpen } from '../IsRecentChatsOpen/IsRecentChatsOpen.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { moveAccessSelection } from '../MoveAccessSelection/MoveAccessSelection.ts'
import { moveRecentChatsSelection } from '../MoveRecentChatsSelection/MoveRecentChatsSelection.ts'
import { moveSelection } from '../MoveSelection/MoveSelection.ts'
import { render } from '../Render/Render.ts'
import { recentChatsFilterName } from '../RenderRecentChats/RenderRecentChats.ts'
import { selectModel } from '../SelectModel/SelectModel.ts'
import {
  initPrompt,
  slashCommands,
  type SlashCommandId,
} from '../SlashCommands/SlashCommands.ts'
import {
  createInitialState,
  type CodexViewState,
  type SlashSubmenu,
} from '../ViewState/ViewState.ts'

export interface ActiveCodexViewInstance extends VirtualDomViewInstance {
  readonly acceptAccessMode: () => void
  readonly acceptRecentChat: () => Promise<void>
  readonly acceptSlashCommand: () => Promise<void>
  readonly closeAccessMenu: () => void
  readonly closeRecentChats: () => void
  readonly closeSlashMenu: () => void
  readonly executeSlashCommand: (id: string) => Promise<void>
  readonly getComponentState: () => CodexViewState
  readonly moveAccessSelection: (delta: number) => void
  readonly moveRecentChatSelection: (delta: number) => void
  readonly moveSlashSelection: (delta: number) => void
  readonly newSession: () => void
  readonly openAccessMenu: () => void
  readonly openRecentChats: () => void
  readonly openSession: (threadId: string) => Promise<void>
  readonly refresh: () => Promise<void>
  readonly reload: () => Promise<void>
  readonly selectAccessMode: (id: string) => void
  readonly setComponentState: (state: Readonly<CodexViewState>) => void
  readonly startSession: (promptOverride?: string) => Promise<void>
  readonly stopSession: (threadId?: string) => Promise<void>
  readonly submitPrompt: () => Promise<void>
  readonly toggleAccessMenu: () => void
  readonly toggleRecentChats: () => void
  readonly useClient: () => Promise<void>
}

export type ClientFactory = () => Promise<CodexClient>

export const dependencyState: { factory: ClientFactory } = {
  factory: (): Promise<CodexClient> => createCodexClient(),
}

export const activeInstances = new Set<ActiveCodexViewInstance>()

export const closedRecentChats = {
  filter: '',
  selectedIndex: -1,
  visible: false,
} as const

export const recentChatsFocusSelector = `[name="${recentChatsFilterName}"]`

export const recentChatsTriggerSelector = '[name="toggleRecentChats"]'

export const recentChatsContextKey = 'codex.recentChatsFocus'

export const accessMenuContextKey = 'codex.accessMenuFocus'

export const accessMenuTriggerSelector = '[name="toggleAccessMenu"]'

// The menu is a div, which has no name attribute to select it by.
export const accessMenuFocusSelector = '.CodexAccessMenu'

export const closedAccessMenu = { selectedIndex: 0, visible: false } as const

export const createInstance = async (
  context?: ViewContext,
): Promise<ActiveCodexViewInstance> => {
  let state: CodexViewState = createInitialState()
  let clientPromise = dependencyState.factory()
  let disposed = false
  let loadPromise: Promise<void> | undefined
  let pollTimer: ReturnType<typeof setInterval> | undefined

  const getClient = (): Promise<CodexClient> => clientPromise

  const requestRerender = (): void => {
    if (disposed || !context?.requestRerender) {
      return
    }
    globalThis.setTimeout(() => void context.requestRerender(), 0)
  }

  const loadSessions = async (showLoading: boolean): Promise<void> => {
    if (disposed) {
      return
    }
    if (loadPromise) {
      await loadPromise
      return
    }
    if (showLoading) {
      state.loading = true
      requestRerender()
    }
    const currentLoad = (async (): Promise<void> => {
      try {
        const client = await getClient()
        state.sessions = await client.listSessions()
        state.error = ''
        if (state.selectedSession) {
          const updated = state.sessions.find(
            (thread) => thread.id === state.selectedSession?.id,
          )
          if (updated) {
            state.selectedSession = {
              ...state.selectedSession,
              ...updated,
              turns: state.selectedSession.turns,
            }
          }
        }
      } catch (error) {
        state.error = getErrorMessage(error)
      } finally {
        state.loading = false
        requestRerender()
      }
    })()
    loadPromise = currentLoad
    await currentLoad
    if (loadPromise === currentLoad) {
      loadPromise = undefined
    }
  }

  const loadWorkspace = async (): Promise<void> => {
    try {
      state.cwd = await getWorkspaceFolder()
    } catch {
      state.cwd = ''
    }
  }

  const loadSettings = async (): Promise<void> => {
    try {
      const client = await getClient()
      const [models, settings] = await Promise.all([
        client.listModels(),
        client.readSettings(state.cwd),
      ])
      state.models = models
      state.settings = settings
    } catch {
      // Model and access labels are optional; the composer works without them.
      state.models = []
      state.settings = undefined
    }
    requestRerender()
  }

  const loadRateLimits = async (): Promise<void> => {
    state.statusPanel = {
      error: '',
      loading: true,
      rateLimits: undefined,
      visible: true,
    }
    requestRerender()
    try {
      const client = await getClient()
      const rateLimits = await client.readRateLimits()
      if (state.statusPanel.visible) {
        state.statusPanel = { ...state.statusPanel, loading: false, rateLimits }
      }
    } catch (error) {
      if (state.statusPanel.visible) {
        state.statusPanel = {
          ...state.statusPanel,
          error: getErrorMessage(error),
          loading: false,
        }
      }
    }
    requestRerender()
  }

  const resetComposer = (): void => {
    state.prompt = ''
    state.slashMenu = { dismissedPrompt: '', selectedIndex: 0, submenu: '' }
  }

  const openSubmenu = (submenu: SlashSubmenu): void => {
    state.accessMenu = closedAccessMenu
    state.mode = 'list'
    state.prompt = ''
    state.notice = ''
    state.slashMenu = { dismissedPrompt: '', selectedIndex: 0, submenu }
    state.slashMenu = {
      ...state.slashMenu,
      selectedIndex: getSubmenuSelectedIndex(state),
    }
  }

  const updatePrompt = (value: string): void => {
    const promptChanged = value !== state.prompt
    state.prompt = value
    if (!promptChanged) {
      return
    }
    state.notice = ''
    state.accessMenu = closedAccessMenu
    state.slashMenu = {
      dismissedPrompt:
        value === state.slashMenu.dismissedPrompt
          ? state.slashMenu.dismissedPrompt
          : '',
      selectedIndex: 0,
      submenu: '',
    }
  }

  const runSlashCommand = async (id: SlashCommandId): Promise<void> => {
    const command = slashCommands.find((candidate) => candidate.id === id)
    if (!command) {
      return
    }
    switch (id) {
      case 'init': {
        resetComposer()
        await instance.startSession(initPrompt)
        return
      }
      case 'model':
      case 'reasoning': {
        openSubmenu(id)
        return
      }
      case 'status': {
        resetComposer()
        state.notice = ''
        await loadRateLimits()
        return
      }
      default: {
        resetComposer()
        state.notice = `${command.label} is not available in Lvce Editor yet.`
      }
    }
  }

  const startPolling = async (): Promise<void> => {
    const interval = await getRefreshInterval()
    pollTimer = globalThis.setInterval(() => void loadSessions(false), interval)
  }

  const disposeClient = async (): Promise<void> => {
    try {
      const client = await getClient()
      await client.dispose()
    } catch {
      // Initialization errors are already displayed by loadSessions.
    }
  }

  const handleNamedClick = async (name: string): Promise<boolean> => {
    switch (name) {
      case 'back':
      case 'cancelNewSession': {
        state.mode = 'list'
        state.error = ''
        requestRerender()
        return true
      }
      case 'clearRecentChatsFilter': {
        state.recentChats = {
          ...state.recentChats,
          filter: '',
          selectedIndex: -1,
        }
        return true
      }
      case 'closeRecentChats': {
        instance.closeRecentChats()
        return true
      }
      case 'closeStatus': {
        state.statusPanel = { ...state.statusPanel, visible: false }
        return true
      }
      case 'newSession': {
        instance.newSession()
        return true
      }
      case 'openModelMenu': {
        openSubmenu('model')
        return true
      }
      case 'openSlashMenu': {
        if (isSlashMenuOpen(state)) {
          instance.closeSlashMenu()
        } else if (!state.prompt.trim()) {
          updatePrompt('/')
        }
        return true
      }
      case 'refresh': {
        await instance.refresh()
        return true
      }
      case 'showFewerSessions':
      case 'viewAllSessions': {
        state.showAllSessions = name === 'viewAllSessions'
        return true
      }
      case 'startSession': {
        await instance.startSession()
        return true
      }
      case 'submitPrompt': {
        await instance.submitPrompt()
        return true
      }
      case 'toggleAccessMenu': {
        instance.toggleAccessMenu()
        return true
      }
      case 'toggleRecentChats': {
        instance.toggleRecentChats()
        return true
      }
      default: {
        return false
      }
    }
  }

  const handleClick = async (name: string): Promise<void> => {
    if (await handleNamedClick(name)) {
      return
    }
    if (name.startsWith('access:')) {
      instance.selectAccessMode(name.slice('access:'.length))
    } else if (name.startsWith('recentChat:')) {
      instance.closeRecentChats()
      await instance.openSession(name.slice('recentChat:'.length))
    } else if (name.startsWith('slash:')) {
      await instance.executeSlashCommand(name.slice('slash:'.length))
    } else if (name.startsWith('session:')) {
      await instance.openSession(name.slice('session:'.length))
    } else if (name.startsWith('stop:')) {
      await instance.stopSession(name.slice('stop:'.length))
    }
  }

  const instance: ActiveCodexViewInstance = {
    acceptAccessMode(): void {
      if (state.accessMenu.visible) {
        instance.selectAccessMode(getSelectedAccessModeId(state))
      }
    },
    async acceptRecentChat(): Promise<void> {
      if (!isRecentChatsOpen(state)) {
        return
      }
      const threadId = getRecentChatToOpen(state)
      if (!threadId) {
        return
      }
      instance.closeRecentChats()
      await instance.openSession(threadId)
    },
    async acceptSlashCommand(): Promise<void> {
      const items = getSlashMenuItems(state)
      const item = items[getSelectedIndex(state)]
      if (item) {
        await instance.executeSlashCommand(item.id)
      }
    },
    closeAccessMenu(): void {
      state.accessMenu = closedAccessMenu
      requestRerender()
    },
    closeRecentChats(): void {
      state.recentChats = closedRecentChats
    },
    closeSlashMenu(): void {
      state.slashMenu = {
        dismissedPrompt: state.prompt,
        selectedIndex: 0,
        submenu: '',
      }
    },
    async dispose(): Promise<void> {
      disposed = true
      activeInstances.delete(instance)
      if (pollTimer) {
        clearInterval(pollTimer)
      }
      await disposeClient()
    },
    async executeSlashCommand(id: string): Promise<void> {
      if (id.startsWith('model:')) {
        const selection = selectModel(state, id.slice('model:'.length))
        state.selectedModel = selection.selectedModel
        state.selectedEffort = selection.selectedEffort
        resetComposer()
        return
      }
      if (id.startsWith('reasoning:')) {
        state.selectedEffort = id.slice('reasoning:'.length)
        resetComposer()
        return
      }
      await runSlashCommand(id as SlashCommandId)
    },
    getComponentState(): CodexViewState {
      return state
    },
    getContext(): Readonly<Record<string, boolean>> {
      const recentChatsOpen = isRecentChatsOpen(state)
      const accessMenuOpen =
        state.accessMenu.visible && state.mode === 'list' && !recentChatsOpen
      const slashMenuOpen =
        isSlashMenuOpen(state) && !recentChatsOpen && !accessMenuOpen
      return {
        [accessMenuContextKey]: accessMenuOpen,
        'codex.composerFocus':
          state.mode === 'list' &&
          state.composerFocused &&
          !slashMenuOpen &&
          !recentChatsOpen &&
          !accessMenuOpen,
        'codex.recentChatsFocus': recentChatsOpen,
        'codex.sessionDetailFocus':
          state.mode === 'detail' && !recentChatsOpen && !accessMenuOpen,
        'codex.sessionsFocus':
          state.mode === 'list' && !recentChatsOpen && !accessMenuOpen,
        'codex.slashCommandsFocus': slashMenuOpen && state.composerFocused,
      }
    },
    async handleEvent(event: Readonly<ViewEvent>): Promise<void> {
      activeInstances.delete(instance)
      activeInstances.add(instance)
      const name = event.name || ''
      if (event.type === 'input') {
        const value = typeof event.value === 'string' ? event.value : ''
        switch (name) {
          case 'cwd': {
            state.cwd = value
            break
          }
          case 'prompt': {
            updatePrompt(value)
            break
          }
          case recentChatsFilterName: {
            state.recentChats = {
              ...state.recentChats,
              filter: value,
              selectedIndex: -1,
            }
            break
          }
        }
        return
      }
      if (
        name === 'prompt' &&
        (event.type === 'focus' || event.type === 'blur')
      ) {
        state.composerFocused = event.type === 'focus'
        return
      }
      if (event.type === 'click') {
        await handleClick(name)
      }
    },
    moveAccessSelection(delta: number): void {
      if (state.accessMenu.visible) {
        state.accessMenu = {
          ...state.accessMenu,
          selectedIndex: moveAccessSelection(state, delta),
        }
      }
    },
    moveRecentChatSelection(delta: number): void {
      if (isRecentChatsOpen(state)) {
        state.recentChats = {
          ...state.recentChats,
          selectedIndex: moveRecentChatsSelection(state, delta),
        }
      }
    },
    moveSlashSelection(delta: number): void {
      if (isSlashMenuOpen(state)) {
        state.slashMenu = {
          ...state.slashMenu,
          selectedIndex: moveSelection(state, delta),
        }
      }
    },
    newSession(): void {
      state.accessMenu = closedAccessMenu
      state.recentChats = closedRecentChats
      state.mode = 'new'
      state.error = ''
      state.prompt = ''
      requestRerender()
    },
    openAccessMenu(): void {
      state.recentChats = closedRecentChats
      state.statusPanel = { ...state.statusPanel, visible: false }
      state.slashMenu = {
        dismissedPrompt: state.prompt,
        selectedIndex: 0,
        submenu: '',
      }
      state.accessMenu = {
        selectedIndex: getInitialAccessIndex(state),
        visible: true,
      }
    },
    openRecentChats(): void {
      if (state.mode === 'new') {
        state.mode = 'list'
      }
      state.accessMenu = closedAccessMenu
      state.recentChats = { ...closedRecentChats, visible: true }
      void loadSessions(false)
    },
    async openSession(threadId: string): Promise<void> {
      state.accessMenu = closedAccessMenu
      state.recentChats = closedRecentChats
      state.loading = true
      requestRerender()
      try {
        const client = await getClient()
        state.selectedSession = await client.readSession(threadId)
        state.mode = 'detail'
        state.error = ''
      } catch (error) {
        state.error = getErrorMessage(error)
      } finally {
        state.loading = false
        requestRerender()
      }
    },
    async refresh(): Promise<void> {
      await loadSessions(true)
      if (!(state.mode === 'detail' && state.selectedSession)) {
        return
      }

      try {
        const client = await getClient()
        state.selectedSession = await client.readSession(
          state.selectedSession.id,
        )
      } catch (error) {
        state.error = getErrorMessage(error)
      }
      requestRerender()
    },
    async reload(): Promise<void> {
      await disposeClient()
      clientPromise = dependencyState.factory()
      state.mode = 'list'
      state.selectedSession = undefined
      await Promise.all([loadSessions(true), loadSettings()])
    },
    render(): readonly VirtualDomNode[] {
      return render(state)
    },
    renderFocus(
      oldContext: Readonly<Record<string, boolean>>,
      newContext: Readonly<Record<string, boolean>>,
    ): string {
      const accessMenuWasOpen = Boolean(oldContext[accessMenuContextKey])
      const accessMenuIsOpen = Boolean(newContext[accessMenuContextKey])
      if (!accessMenuWasOpen && accessMenuIsOpen) {
        return accessMenuFocusSelector
      }
      if (accessMenuWasOpen && !accessMenuIsOpen) {
        return state.mode === 'list' ? accessMenuTriggerSelector : ''
      }
      const wasOpen = Boolean(oldContext[recentChatsContextKey])
      const isOpen = Boolean(newContext[recentChatsContextKey])
      if (!wasOpen && isOpen) {
        return recentChatsFocusSelector
      }
      if (wasOpen && !isOpen && state.mode !== 'new') {
        return recentChatsTriggerSelector
      }
      return ''
    },
    selectAccessMode(id: string): void {
      const mode = findAccessMode(id)
      state.accessMenu = closedAccessMenu
      if (mode) {
        state.selectedAccess = mode.id
      }
      requestRerender()
    },
    setComponentState(newState: Readonly<CodexViewState>): void {
      state = newState
    },
    async startSession(promptOverride?: string): Promise<void> {
      const prompt = (promptOverride || state.prompt).trim()
      if (!prompt) {
        state.error = 'Enter a task for Codex.'
        requestRerender()
        return
      }
      state.starting = true
      state.error = ''
      requestRerender()
      try {
        const client = await getClient()
        const thread = await client.startSession({
          ...getAccessSessionOptions(state),
          cwd: state.cwd,
          ...(state.selectedEffort && { effort: state.selectedEffort }),
          ...(state.selectedModel && {
            model: getCurrentModelId(state) || state.selectedModel,
          }),
          prompt,
        })
        state.selectedSession = await client.readSession(thread.id)
        state.mode = 'detail'
        state.prompt = ''
        await loadSessions(false)
      } catch (error) {
        state.error = getErrorMessage(error)
      } finally {
        state.starting = false
        requestRerender()
      }
    },
    async stopSession(threadId?: string): Promise<void> {
      const id = threadId || state.selectedSession?.id
      if (!id || state.stoppingThreadId) {
        return
      }
      state.stoppingThreadId = id
      state.error = ''
      requestRerender()
      try {
        const client = await getClient()
        await client.stopSession(id)
        await loadSessions(false)
        if (state.selectedSession?.id === id) {
          state.selectedSession = await client.readSession(id)
        }
      } catch (error) {
        state.error = getErrorMessage(error)
      } finally {
        state.stoppingThreadId = ''
        requestRerender()
      }
    },
    async submitPrompt(): Promise<void> {
      if (isSlashMenuOpen(state)) {
        await instance.acceptSlashCommand()
        return
      }
      const command = findSlashCommand(state.prompt)
      if (command) {
        await runSlashCommand(command.id)
        return
      }
      await instance.startSession()
    },
    toggleAccessMenu(): void {
      if (state.accessMenu.visible) {
        instance.closeAccessMenu()
      } else {
        instance.openAccessMenu()
      }
    },
    toggleRecentChats(): void {
      if (isRecentChatsOpen(state)) {
        instance.closeRecentChats()
      } else {
        instance.openRecentChats()
      }
    },
    async useClient(): Promise<void> {
      if (pollTimer) {
        clearInterval(pollTimer)
        pollTimer = undefined
      }
      await loadPromise
      await disposeClient()
      clientPromise = dependencyState.factory()
      const { cwd } = state
      state = { ...createInitialState(), cwd, loading: state.loading }
      await Promise.all([loadSessions(true), loadSettings()])
    },
  }

  activeInstances.add(instance)
  void (async (): Promise<void> => {
    const loadWorkspaceAndSettings = async (): Promise<void> => {
      await loadWorkspace()
      await loadSettings()
    }
    await Promise.all([loadWorkspaceAndSettings(), loadSessions(false)])
    if (!disposed) {
      await startPolling()
    }
  })()
  return instance
}
