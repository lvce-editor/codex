import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ExportDialogState } from '../ExportDialog/ExportDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { canExport, exportCloseLabel, exportCopyLabel, exportDialogTitle, exportDoneName, exportSaveLabel } from '../ExportDialog/ExportDialog.ts'
import { renderClosedDialog, renderDialog, type DialogOptions } from '../RenderDialog/RenderDialog.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const exportDialogOptions: DialogOptions = {
  classNames: {
    close: 'ClaudeExportClose',
    dialog: 'ClaudeExportDialog',
    header: 'ClaudeExportHeader',
    title: 'ClaudeExportTitle',
  },
  closeName: 'closeExportDialog',
  title: exportDialogTitle,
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
    renderExportButton('ClaudeExportButton ClaudeExportDone', exportCloseLabel, exportDoneName, false),
  ])
}

/**
The Export session dialog, see RenderDialog.
*/
export const renderExportDialog = (dialog: Readonly<ExportDialogState>): TreeNode => {
  if (!dialog.visible) {
    return renderClosedDialog()
  }
  return renderDialog(exportDialogOptions, [...renderExportMessage(dialog), renderExportActions(dialog)])
}
