import type { CodexViewState } from '../ViewState/ViewState.ts'

export const getQuery = (state: Readonly<CodexViewState>): string =>
  state.recentChats.filter.trim().toLowerCase()
