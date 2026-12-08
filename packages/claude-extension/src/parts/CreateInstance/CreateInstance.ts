import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import {
  getWorkspaceFolder,
  type ViewContext,
  type ViewEvent,
  type VirtualDomViewInstance,
} from '@lvce-editor/api'
import type {
  ClaudeEntry,
  MockClaudeData,
  RunSnapshot,
} from '../ClaudeTypes/ClaudeTypes.ts'
import {
  createClaudeClient,
  type ClaudeClient,
} from '../ClaudeClient/ClaudeClient.ts'
import { createInitialState } from '../InitialState/InitialState.ts'
import { isBusy, render, type ClaudeViewState } from '../Render/Render.ts'

export interface ActiveClaudeViewInstance extends VirtualDomViewInstance {
  readonly getComponentState: () => ClaudeViewState
  readonly newChat: () => Promise<void>
  readonly reset: () => void
  readonly setComponentState: (state: Readonly<ClaudeViewState>) => void
  readonly stop: () => Promise<void>
  readonly submit: () => Promise<void>
}

// All Claude views share one node process connection, so recreating a view
// (for example after switching the side bar) does not restart that process.
const clientState: { promise: Promise<ClaudeClient> | undefined } = {
  promise: undefined,
}

const createSharedClient = async (): Promise<ClaudeClient> => {
  try {
    return await createClaudeClient()
  } catch (error) {
    // Allow the next prompt to retry starting the node process.
    clientState.promise = undefined
    throw error
  }
}

const getSharedClient = (): Promise<ClaudeClient> => {
  clientState.promise ||= createSharedClient()
  return clientState.promise
}

const activeInstances = new Set<ActiveClaudeViewInstance>()

export const useMockData = async (
  data: Readonly<MockClaudeData>,
): Promise<void> => {
  const client = await getSharedClient()
  await client.useMockData(data)
  for (const instance of activeInstances) {
    instance.reset()
  }
}

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const createInstance = async (
  context?: ViewContext,
): Promise<ActiveClaudeViewInstance> => {
  let state: ClaudeViewState = createInitialState()
  let disposed = false
  let followedRunId = ''

  const getClient = getSharedClient

  const requestRerender = (): void => {
    if (disposed || !context?.requestRerender) {
      return
    }
    globalThis.setTimeout(() => void context.requestRerender(), 0)
  }

  const updateEntry = (
    runId: string,
    update: (entry: Readonly<ClaudeEntry>) => ClaudeEntry,
  ): void => {
    state.entries = state.entries.map((entry) =>
      entry.id === runId ? update(entry) : entry,
    )
  }

  const applySnapshot = (snapshot: Readonly<RunSnapshot>): void => {
    updateEntry(snapshot.id, (entry) => ({
      ...entry,
      error: snapshot.error,
      output: snapshot.output,
      status: snapshot.status,
    }))
    if (snapshot.sessionId) {
      state.sessionId = snapshot.sessionId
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

  const loadWorkspace = async (): Promise<void> => {
    try {
      state.cwd = await getWorkspaceFolder()
    } catch {
      state.cwd = ''
    }
  }

  const instance: ActiveClaudeViewInstance = {
    async dispose(): Promise<void> {
      disposed = true
      followedRunId = ''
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
        case 'newChat':
          await instance.newChat()
          return
        case 'stop':
          await instance.stop()
          return
        case 'submit':
          await instance.submit()
          return
        default:
          return
      }
    },
    async newChat(): Promise<void> {
      await instance.stop()
      instance.reset()
    },
    render(): readonly VirtualDomNode[] {
      return render(state)
    },
    reset(): void {
      followedRunId = ''
      state = { ...createInitialState(), cwd: state.cwd }
      requestRerender()
    },
    setComponentState(newState: Readonly<ClaudeViewState>): void {
      state = { ...newState }
      if (state.activeRunId && state.activeRunId !== followedRunId) {
        void followRun(state.activeRunId)
      }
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
        const snapshot = await client.startRun({
          cwd: state.cwd,
          prompt,
          sessionId: state.sessionId,
        })
        state.entries = [
          ...state.entries,
          {
            error: snapshot.error,
            id: snapshot.id,
            output: snapshot.output,
            prompt,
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
  }

  activeInstances.add(instance)
  void loadWorkspace()
  return instance
}
