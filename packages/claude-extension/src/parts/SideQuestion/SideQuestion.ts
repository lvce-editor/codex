// A side question of the /btw command, like the Side question panel of the
// Claude Code VS Code extension: Claude answers it in a separate request,
// which neither interrupts the chat nor adds to its conversation.

import type { RunStatus } from '../ClaudeTypes/ClaudeTypes.ts'

export type SideQuestionStatus = 'completed' | 'failed' | 'running'

export interface SideQuestion {
  // The text of the answer so far, as Markdown.
  readonly answer: string
  readonly error: string
  readonly question: string
  // The run that answers the question, or an empty string while it starts.
  readonly runId: string
  // The session of the run, which ends with the run.
  readonly sessionId: string
  readonly status: SideQuestionStatus
}

export const sideQuestionTitle = 'Side question'

export const dismissSideQuestionName = 'dismissSideQuestion'

export const dismissSideQuestionLabel = 'Dismiss side question'

export const sideQuestionThinkingText = 'Thinking…'

export const sideQuestionEmptyAnswerText = 'Claude did not answer the side question.'

// Side questions cannot use tools that need a permission, a plan approval or
// answers of the user: the side card offers no way to give them.
export const sideQuestionToolDeniedMessage = 'This is a side question. Answer it without tools that need a permission.'

export const sideQuestionPlanFeedback = 'This is a side question. Answer it directly, without a plan.'

export const startSideQuestion = (question: string): SideQuestion => ({
  answer: '',
  error: '',
  question,
  runId: '',
  sessionId: '',
  status: 'running',
})

// A stopped side question shows the answer it has, like a completed one.
export const getSideQuestionStatus = (status: RunStatus): SideQuestionStatus => {
  if (status === 'running' || status === 'failed') {
    return status
  }
  return 'completed'
}
