import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import {
  getWorkspaceFolder,
  openUri,
  type ViewContext,
  type ViewEvent,
  type VirtualDomViewInstance,
} from '@lvce-editor/api'
import type {
  ClaudeEntry,
  ErrorKind,
  MockClaudeData,
  RunSnapshot,
} from '../ClaudeTypes/ClaudeTypes.ts'
import {
  addChat,
  createChatId,
  currentChatId,
  removeChat,
} from '../ChatHistory/ChatHistory.ts'
import {
  createClaudeClient,
  type ClaudeClient,
} from '../ClaudeClient/ClaudeClient.ts'
import { createInitialState } from '../InitialState/InitialState.ts'
import { createMockClaudeClient } from '../MockClaudeClient/MockClaudeClient.ts'
import { getUsageWarning, upgradeUrl, usageUrl } from '../Notices/Notices.ts'
import {
  findPermissionMode,
  getNextPermissionModeId,
  getPermissionCliValue,
  getSelectedPermissionModeId,
  getInitialPermissionIndex,
  movePermissionSelection,
} from '../PermissionModes/PermissionModes.ts'
import {
  getPromptCacheExpiresAt,
  getPromptCacheRefreshDelay,
} from '../PromptCache/PromptCache.ts'
import {
  getCurrentChat,
  isBusy,
  render,
  type ClaudeViewState,
} from '../Render/Render.ts'

export interface ActiveClaudeViewInstance extends VirtualDomViewInstance {
  readonly acceptPermissionMode: () => void
  readonly closePermissionMenu: () => void
  readonly cyclePermissionMode: () => void
  readonly getComponentState: () => ClaudeViewState
  readonly movePermissionSelection: (delta: number) => void
  readonly newChat: () => Promise<void>
  readonly openChat: (id: string) => Promise<void>
  readonly openPermissionMenu: () => void
  readonly refreshAccount: () => Promise<void>
  readonly renderFocus: (
    oldContext: Readonly<Record<string, boolean>>,
    newContext: Readonly<Record<string, boolean>>,
  ) => string
  readonly reset: () => Promise<void>
  readonly selectPermissionMode: (id: string) => void
  readonly setComponentState: (state: Readonly<ClaudeViewState>) => void
  readonly stop: () => Promise<void>
  readonly submit: () => Promise<void>
  readonly toggleBookmark: () => void
  readonly toggleHistory: () => void
  readonly togglePermissionMenu: () => void
}

const closedPermissionMenu = { selectedIndex: 0, visible: false } as const
const permissionMenuContextKey = 'claude.permissionMenuFocus'
const permissionMenuFocusSelector = '.ClaudePermissionMenu'
const permissionMenuTriggerSelector = '[name="togglePermissionMenu"]'

// All Claude views share one node process connection, so recreating a view
// (for example after switching the side bar) does not restart that process.
const clientState: {
  generation: number
  promise: Promise<ClaudeClient> | undefined
} = {
  generation: 0,
  promise: undefined,
}

const createSharedClient = async (
  generation: number,
  workspaceUri: string,
): Promise<ClaudeClient> => {
  try {
    return await createClaudeClient({ workspaceUri })
  } catch (error) {
    // Allow the next prompt to retry starting the node process, unless mock
    // data replaced the client in the meantime.
    if (clientState.generation === generation) {
      clientState.promise = undefined
    }
    throw error
  }
}

const getSharedClient = (workspaceUri: string): Promise<ClaudeClient> => {
  clientState.promise ||= createSharedClient(
    clientState.generation,
    workspaceUri,
  )
  return clientState.promise
}

const activeInstances = new Set<ActiveClaudeViewInstance>()

/**
Answers prompts with mock data in this worker instead of the node process, so
tests also work where there is no node process, for example on the web.
*/
export const useMockData = async (
  data: Readonly<MockClaudeData>,
): Promise<void> => {
  const previous = clientState.promise
  clientState.generation++
  clientState.promise = Promise.resolve(createMockClaudeClient(data))
  try {
    const client = await previous
    await client?.dispose()
  } catch {
    // The previous client could not start, for example on the web.
  }
  await Promise.all(Array.from(activeInstances, (instance) => instance.reset()))
}

const initialAccountTimeout = 2000

const delay = async (ms: number): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<void>()
  globalThis.setTimeout(resolve, ms)
  await promise
}

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const createInstance = async (
  context?: ViewContext,
): Promise<ActiveClaudeViewInstance> => {
  let state: ClaudeViewState = createInitialState()
  let disposed = false
  let followedRunId = ''
  let accountRequest = 0
  let promptCacheTimer: ReturnType<typeof globalThis.setTimeout> | undefined

  // The workspace decides where the node process runs, so read it first.
  const loadWorkspace = async (): Promise<void> => {
    try {
      state.cwd = await getWorkspaceFolder()
    } catch {
      state.cwd = ''
    }
  }

  const workspacePromise = loadWorkspace()

  const getClient = async (): Promise<ClaudeClient> => {
    await workspacePromise
    return getSharedClient(state.cwd)
  }

  const requestRerender = (): void => {
    if (disposed || !context?.requestRerender) {
      return
    }
    globalThis.setTimeout(() => void context.requestRerender(), 0)
  }

  // Rerenders when the minutes left of the prompt cache change, and once more
  // when it expires.
  const schedulePromptCacheRerender = (): void => {
    globalThis.clearTimeout(promptCacheTimer)
    promptCacheTimer = undefined
    if (disposed) {
      return
    }
    const delayMs = getPromptCacheRefreshDelay(
      state.promptCacheExpiresAt,
      Date.now(),
    )
    if (delayMs === -1) {
      return
    }
    promptCacheTimer = globalThis.setTimeout(() => {
      promptCacheTimer = undefined
      requestRerender()
      schedulePromptCacheRerender()
    }, delayMs)
  }

  const updateEntry = (
    runId: string,
    update: (entry: Readonly<ClaudeEntry>) => ClaudeEntry,
  ): void => {
    state.entries = state.entries.map((entry) =>
      entry.id === runId ? update(entry) : entry,
    )
  }

  const openUsageLink = async (url: string): Promise<void> => {
    try {
      await openUri(url)
    } catch (error) {
      state.error = getErrorMessage(error)
      requestRerender()
    }
  }

  const accountErrorKinds: readonly ErrorKind[] = [
    'notInstalled',
    'notLoggedIn',
  ]

  const applySnapshot = (snapshot: Readonly<RunSnapshot>): void => {
    updateEntry(snapshot.id, (entry) => ({
      ...entry,
      blocks: snapshot.blocks,
      error: snapshot.error,
      errorDetail: snapshot.errorDetail,
      errorKind: snapshot.errorKind,
      output: snapshot.output,
      rateLimit: snapshot.rateLimit,
      status: snapshot.status,
    }))
    if (snapshot.sessionId) {
      state.sessionId = snapshot.sessionId
    }
    if (snapshot.rateLimit) {
      state.rateLimit = snapshot.rateLimit
    }
    if (snapshot.promptCache) {
      // A response that only reads the cache does not report its lifetime.
      const ttlSeconds =
        snapshot.promptCache.ttlSeconds || state.promptCacheTtlSeconds
      state.promptCacheTtlSeconds = ttlSeconds
      state.promptCacheExpiresAt = getPromptCacheExpiresAt(
        snapshot.promptCache,
        ttlSeconds,
        Date.now(),
      )
      schedulePromptCacheRerender()
    }
    if (accountErrorKinds.includes(snapshot.errorKind)) {
      // The login or installation changed since the account was last read.
      void loadAccount()
    }
    if (snapshot.status === 'running' || state.activeRunId !== snapshot.id) {
      return
    }
    state.activeRunId = ''
    state.stopping = false
  }

  const followRun = async (runId: string): Promise<void> => {
    followedRunId = runId
    let version = -1
    try {
      while (!disposed && followedRunId === runId) {
        const client = await getClient()
        const snapshot = await client.readRun(runId, version)
        if (followedRunId !== runId) {
          return
        }
        ;({ version } = snapshot)
        applySnapshot(snapshot)
        requestRerender()
        if (snapshot.status !== 'running') {
          return
        }
      }
    } catch (error) {
      if (followedRunId !== runId) {
        return
      }
      updateEntry(runId, (entry) => ({
        ...entry,
        error: getErrorMessage(error),
        errorKind: 'unknown',
        status: 'failed',
      }))
      if (state.activeRunId === runId) {
        state.activeRunId = ''
        state.stopping = false
      }
      requestRerender()
    } finally {
      if (followedRunId === runId) {
        followedRunId = ''
      }
    }
  }

  async function loadAccount(): Promise<void> {
    const request = ++accountRequest
    try {
      const client = await getClient()
      const account = await client.getAccount()
      if (disposed || request !== accountRequest) {
        return
      }
      state.account = account
      state.unavailable = ''
    } catch (error) {
      if (disposed || request !== accountRequest) {
        return
      }
      // The node process cannot start, for example in a browser.
      state.unavailable = getErrorMessage(error)
    }
    requestRerender()
  }

  // Moves the open chat into the session history and returns the history.
  const archiveCurrentChat = (): ClaudeViewState['history'] => {
    const chat = getCurrentChat(state)
    return addChat(state.history, {
      ...chat,
      id: chat.id || createChatId(state.history.map((item) => item.id)),
    })
  }

  // Shows a chat, keeping the history, workspace, login, usage limit and
  // chosen mode. Those belong to the account rather than to a chat.
  const showChat = (
    chat: Readonly<
      Pick<
        ClaudeViewState,
        'bookmarked' | 'chatId' | 'chatUpdatedAt' | 'entries' | 'sessionId'
      >
    >,
    history: ClaudeViewState['history'],
  ): void => {
    followedRunId = ''
    state = {
      ...createInitialState(),
      ...chat,
      account: state.account,
      cwd: state.cwd,
      dismissedUsageWarning: state.dismissedUsageWarning,
      history,
      rateLimit: state.rateLimit,
      selectedPermissionMode: state.selectedPermissionMode,
      unavailable: state.unavailable,
    }
    schedulePromptCacheRerender()
    requestRerender()
  }

  const instance: ActiveClaudeViewInstance = {
    acceptPermissionMode(): void {
      if (state.permissionMenu.visible) {
        instance.selectPermissionMode(
          getSelectedPermissionModeId(state.permissionMenu.selectedIndex),
        )
      }
    },
    closePermissionMenu(): void {
      state.permissionMenu = closedPermissionMenu
      requestRerender()
    },
    cyclePermissionMode(): void {
      state.selectedPermissionMode = getNextPermissionModeId(
        state.selectedPermissionMode,
      )
      requestRerender()
    },
    async dispose(): Promise<void> {
      disposed = true
      followedRunId = ''
      globalThis.clearTimeout(promptCacheTimer)
      promptCacheTimer = undefined
      activeInstances.delete(instance)
      if (!state.activeRunId) {
        return
      }
      try {
        const client = await getClient()
        await client.stopRun(state.activeRunId)
      } catch {
        // The run may already have finished.
      }
    },
    getComponentState(): ClaudeViewState {
      return state
    },
    getContext(): Readonly<Record<string, boolean>> {
      return {
        'claude.chatFocus': true,
        'claude.running': isBusy(state),
        [permissionMenuContextKey]: state.permissionMenu.visible,
      }
    },
    async handleEvent(event: Readonly<ViewEvent>): Promise<void> {
      activeInstances.delete(instance)
      activeInstances.add(instance)
      const name = event.name || ''
      if (event.type === 'input') {
        if (name === 'prompt') {
          state.prompt = typeof event.value === 'string' ? event.value : ''
        }
        return
      }
      if (event.type !== 'click') {
        return
      }
      switch (name) {
        case 'dismissUsageWarning':
          state.dismissedUsageWarning =
            getUsageWarning(state.rateLimit)?.key || ''
          requestRerender()
          return
        case 'newChat':
          await instance.newChat()
          return
        case 'openUpgradePage':
          await openUsageLink(upgradeUrl)
          return
        case 'openUsagePage':
          await openUsageLink(usageUrl)
          return
        case 'refreshAccount':
          await instance.refreshAccount()
          return
        case 'stop':
          await instance.stop()
          return
        case 'submit':
          await instance.submit()
          return
        case 'toggleBookmark':
          instance.toggleBookmark()
          return
        case 'toggleHistory':
          instance.toggleHistory()
          return
        case 'togglePermissionMenu':
          instance.togglePermissionMenu()
          return
        default:
          if (name.startsWith('permission:')) {
            instance.selectPermissionMode(name.slice('permission:'.length))
          } else if (name.startsWith('history:')) {
            await instance.openChat(name.slice('history:'.length))
          }
          return
      }
    },
    movePermissionSelection(delta: number): void {
      if (!state.permissionMenu.visible) {
        return
      }

      state.permissionMenu = {
        ...state.permissionMenu,
        selectedIndex: movePermissionSelection(
          state.permissionMenu.selectedIndex,
          delta,
        ),
      }
      requestRerender()
    },
    async newChat(): Promise<void> {
      await instance.stop()
      // The previous chat stays available in the session history.
      showChat(
        {
          bookmarked: false,
          chatId: '',
          chatUpdatedAt: 0,
          entries: [],
          sessionId: '',
        },
        archiveCurrentChat(),
      )
      await loadAccount()
    },
    async openChat(id: string): Promise<void> {
      if (id === currentChatId || id === state.chatId) {
        state.historyVisible = false
        requestRerender()
        return
      }
      const chat = state.history.find((item) => item.id === id)
      // A prompt that is still starting would be added to the wrong chat.
      if (!chat || state.starting) {
        return
      }
      await instance.stop()
      // A follow-up prompt resumes the Claude session of the chat.
      showChat(
        {
          bookmarked: chat.bookmarked,
          chatId: chat.id,
          chatUpdatedAt: chat.updatedAt,
          entries: chat.entries,
          sessionId: chat.sessionId,
        },
        removeChat(archiveCurrentChat(), chat.id),
      )
    },
    openPermissionMenu(): void {
      state.historyVisible = false
      state.permissionMenu = {
        selectedIndex: getInitialPermissionIndex(state.selectedPermissionMode),
        visible: true,
      }
      requestRerender()
    },
    async refreshAccount(): Promise<void> {
      await loadAccount()
    },
    render(): readonly VirtualDomNode[] {
      return render(state)
    },
    renderFocus(
      oldContext: Readonly<Record<string, boolean>>,
      newContext: Readonly<Record<string, boolean>>,
    ): string {
      const wasOpen = Boolean(oldContext[permissionMenuContextKey])
      const isOpen = Boolean(newContext[permissionMenuContextKey])
      if (!wasOpen && isOpen) {
        return permissionMenuFocusSelector
      }
      if (wasOpen && !isOpen) {
        return permissionMenuTriggerSelector
      }
      return ''
    },
    // Forgets all chats, for example when tests use new mock data.
    async reset(): Promise<void> {
      followedRunId = ''
      // Starting a new chat keeps the chosen mode, like the Modes picker of
      // the Claude Code VS Code extension.
      state = {
        ...createInitialState(),
        cwd: state.cwd,
        selectedPermissionMode: state.selectedPermissionMode,
      }
      schedulePromptCacheRerender()
      requestRerender()
      await loadAccount()
    },
    selectPermissionMode(id: string): void {
      if (findPermissionMode(id)) {
        state.selectedPermissionMode = id
      }
      state.permissionMenu = closedPermissionMenu
      requestRerender()
    },
    setComponentState(newState: Readonly<ClaudeViewState>): void {
      // A saved login state can be stale, so keep the current one and read it
      // again. Saved state from before the Modes picker lacks its fields.
      state = {
        ...createInitialState(),
        ...newState,
        account: state.account,
        historyVisible: false,
        permissionMenu: closedPermissionMenu,
        unavailable: state.unavailable,
      }
      if (state.activeRunId && state.activeRunId !== followedRunId) {
        void followRun(state.activeRunId)
      }
      schedulePromptCacheRerender()
      void loadAccount()
    },
    async stop(): Promise<void> {
      const runId = state.activeRunId
      if (!runId || state.stopping) {
        return
      }
      state.stopping = true
      requestRerender()
      try {
        const client = await getClient()
        applySnapshot(await client.stopRun(runId))
      } catch (error) {
        state.error = getErrorMessage(error)
        state.stopping = false
      }
      requestRerender()
    },
    async submit(): Promise<void> {
      if (isBusy(state)) {
        return
      }
      const prompt = state.prompt.trim()
      if (!prompt) {
        state.error = 'Enter a prompt for Claude.'
        requestRerender()
        return
      }
      state.starting = true
      state.error = ''
      requestRerender()
      try {
        const client = await getClient()
        const permissionMode = getPermissionCliValue(
          state.selectedPermissionMode,
        )
        const snapshot = await client.startRun({
          cwd: state.cwd,
          prompt,
          sessionId: state.sessionId,
          ...(permissionMode && { permissionMode }),
        })
        state.chatUpdatedAt = Date.now()
        state.entries = [
          ...state.entries,
          {
            blocks: snapshot.blocks,
            createdAt: Date.now(),
            error: snapshot.error,
            errorDetail: snapshot.errorDetail,
            errorKind: snapshot.errorKind,
            id: snapshot.id,
            output: snapshot.output,
            prompt,
            rateLimit: snapshot.rateLimit,
            status: snapshot.status,
          },
        ]
        state.prompt = ''
        if (snapshot.status === 'running') {
          state.activeRunId = snapshot.id
          void followRun(snapshot.id)
        }
      } catch (error) {
        state.error = getErrorMessage(error)
      } finally {
        state.starting = false
        requestRerender()
      }
    },
    toggleBookmark(): void {
      state.bookmarked = !state.bookmarked
      requestRerender()
    },
    toggleHistory(): void {
      state.historyVisible = !state.historyVisible
      if (state.historyVisible) {
        state.permissionMenu = closedPermissionMenu
      }
      requestRerender()
    },
    togglePermissionMenu(): void {
      if (state.permissionMenu.visible) {
        instance.closePermissionMenu()
      } else {
        instance.openPermissionMenu()
      }
    },
  }

  activeInstances.add(instance)
  // Include the login state in the first render when it is quick to read. A
  // rerender requested before the view is registered would be lost.
  await Promise.race([loadAccount(), delay(initialAccountTimeout)])
  return instance
}
