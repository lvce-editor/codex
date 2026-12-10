import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getQuery } from '../GetQuery/GetQuery.ts'

export const getEmptyMessage = (state: Readonly<CodexViewState>): string =>
  getQuery(state) ? 'No chats found' : 'No chats yet'
