import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getMatchingSessions } from '../GetMatchingSessions/GetMatchingSessions.ts'

export const getCount = (state: Readonly<CodexViewState>): number =>
  getMatchingSessions(state).length
