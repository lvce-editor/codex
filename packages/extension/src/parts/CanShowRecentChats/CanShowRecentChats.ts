import type { CodexViewState } from '../ViewState/ViewState.ts'

export const canShowRecentChats = (state: Readonly<CodexViewState>): boolean =>
  state.mode === 'list' || state.mode === 'detail'
