import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { getFocusableNames } from '../GetFocusableNames/GetFocusableNames.ts'
import { renderContextDialog } from '../RenderContextDialog/RenderContextDialog.ts'
import { renderExportDialog } from '../RenderExportDialog/RenderExportDialog.ts'
import { renderFeedbackDialog } from '../RenderFeedbackDialog/RenderFeedbackDialog.ts'
import { renderHooksDialog } from '../RenderHooksDialog/RenderHooksDialog.ts'
import { renderMcpDialog } from '../RenderMcpDialog/RenderMcpDialog.ts'
import { renderUsagePanel } from '../RenderUsagePanel/RenderUsagePanel.ts'

/**
The dialogs over the chat. Each of them always has its overlay element, see
renderClosedDialog.
*/
export const renderDialogs = (state: Readonly<ClaudeViewState>): readonly TreeNode[] => [
  renderUsagePanel(state.usagePanel, state.account),
  renderFeedbackDialog(state.feedbackDialog),
  renderExportDialog(state.exportDialog),
  renderHooksDialog(state.hooksDialog),
  renderMcpDialog(state.mcpDialog),
  renderContextDialog(state.contextDialog),
]

/**
The names of the controls of the open dialog that Tab moves the focus to. A
closed dialog has none.
*/
export const getDialogFocusableNames = (state: Readonly<ClaudeViewState>): readonly string[] => renderDialogs(state).flatMap(getFocusableNames)
