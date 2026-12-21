import type { ClaudeViewState } from '../Render/Render.ts'

/**
Whether a dialog is open over the chat: the Account & Usage or Status panel,
or the Feedback, Export session, Hooks, MCP servers or Context usage dialog.
See RenderDialog.
*/
export const isDialogOpen = (state: Readonly<ClaudeViewState>): boolean =>
  state.usagePanel.visible ||
  state.feedbackDialog.visible ||
  state.exportDialog.visible ||
  state.hooksDialog.visible ||
  state.mcpDialog.visible ||
  state.contextDialog.visible ||
  state.statusPanel.visible
