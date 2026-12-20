import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ExportDialogState } from '../ExportDialog/ExportDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { canExport, exportCloseLabel, exportCopyLabel, exportDialogTitle, exportSaveLabel } from '../ExportDialog/ExportDialog.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const renderExportHeader = (): TreeNode => {
  const title = element(VirtualDomElements.H2, 'ClaudeExportTitle', [textNode(exportDialogTitle)])
  return div('ClaudeExportHeader', [title, iconButton('closeExportDialog', 'Close', 'ClaudeExportClose')])
}

const renderExportMessage = (dialog: Readonly<ExportDialogState>): readonly TreeNode[] => {
  if (!dialog.message) {
    return []
  }
  const className = dialog.messageIsError ? 'ClaudeExportMessage ClaudeExportError' : 'ClaudeExportMessage'
  return [span(className, dialog.message)]
}

const renderExportButton = (className: string, label: string, name: string, disabled: boolean): TreeNode =>
  element(VirtualDomElements.Button, className, [textNode(label)], {
    name,
    onClick: 'handleClick',
    type: 'button',
    // Like the icon buttons, only a disabled button gets the attributes.
    ...(disabled && { ariaDisabled: true, disabled: true }),
  })

const renderExportActions = (dialog: Readonly<ExportDialogState>): TreeNode => {
  const disabled = !canExport(dialog)
  return div('ClaudeExportActions', [
    renderExportButton('ClaudeExportButton ClaudeExportCopy', exportCopyLabel, 'copyExport', disabled),
    renderExportButton('ClaudeExportButton ClaudeExportSave', exportSaveLabel, 'saveExport', disabled),
    renderExportButton('ClaudeExportButton ClaudeExportDone', exportCloseLabel, 'closeExportDialog', false),
  ])
}

/**
The Export session dialog. The overlay element always exists, hidden while the
dialog is closed, so that the nodes after it keep their positions in the view,
like the Feedback dialog.
*/
export const renderExportDialog = (dialog: Readonly<ExportDialogState>): TreeNode => {
  if (!dialog.visible) {
    return div('ClaudeExportOverlay ClaudeExportOverlayHidden', [])
  }
  const panel = div('ClaudeExportDialog', [renderExportHeader(), ...renderExportMessage(dialog), renderExportActions(dialog)], {
    ariaLabel: exportDialogTitle,
    ariaModal: true,
    role: 'dialog',
    tabIndex: 0,
  })
  return div('ClaudeExportOverlay', [panel])
}
