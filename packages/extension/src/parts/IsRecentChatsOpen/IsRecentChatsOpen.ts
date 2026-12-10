import type { CodexViewState } from '../ViewState/ViewState.ts'
import { canShowRecentChats } from '../CanShowRecentChats/CanShowRecentChats.ts'

export const isRecentChatsOpen = (state: Readonly<CodexViewState>): boolean =>
  state.recentChats.visible && canShowRecentChats(state)
