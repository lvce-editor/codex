import type { CodexViewState } from '../ViewState/ViewState.ts'
import { isActive } from '../IsActive/IsActive.ts'

export const getInProgressCount = (state: Readonly<CodexViewState>): number =>
  state.sessions.filter((thread) => isActive(thread.status)).length
