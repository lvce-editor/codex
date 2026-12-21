import type { ClaudeViewState } from '../Render/Render.ts'

/**
Whether a dialog is open over the chat: the Account & Usage panel, or the
Feedback, Export session or Hooks dialog. See RenderDialog.
*/
export const isDialogOpen = (state: Readonly<ClaudeViewState>): boolean =>
  state.usagePanel.visible || state.feedbackDialog.visible || state.exportDialog.visible || state.hooksDialog.visible
