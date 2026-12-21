/**
The Export session dialog, over the chat like the dialog of the Claude Code
VS Code extension. It offers to copy the chat to the clipboard or to save it to
a file. Nothing is written into the workspace until the user picks Save to
file, and the saved file is not opened, so it is never attached to the next
prompt as the open file.
*/
export interface ExportDialogState {
  // A message in the dialog, such as that the chat is empty or that saving failed.
  readonly message: string
  readonly messageIsError: boolean
  // The chat as plain text, taken when the dialog opens. Empty when there is
  // nothing to export.
  readonly text: string
  readonly visible: boolean
}

export const closedExportDialog: ExportDialogState = {
  message: '',
  messageIsError: false,
  text: '',
  visible: false,
}

// The keybinding context of the dialog: Escape closes it while it is open.
export const exportDialogContextKey = 'claude.exportDialogFocus'

// The dialog takes the focus when it opens, so that Escape closes it.
export const exportDialogSelector = '.ClaudeExportDialog'

export const exportDialogTitle = 'Export session'

export const exportCopyLabel = 'Copy to clipboard'

export const exportSaveLabel = 'Save to file'

export const exportCloseLabel = 'Close'

// The name of the Close button. It differs from the name of the close button in
// the header, so that Tab can tell the two apart.
export const exportDoneName = 'doneExportDialog'

export const exportEmptyMessage = 'There is no conversation to export yet.'

export const exportNoFolderMessage = 'Open a folder to save the session to.'

export const copiedExportMessage = 'Copied the session to the clipboard.'

export const getSavedExportMessage = (fileName: string): string => `Saved the session to ${fileName}.`

// The dialog for the chat as plain text. An empty chat shows that there is
// nothing to export instead of the copy and save actions.
export const openExportDialog = (text: string): ExportDialogState => ({
  message: text ? '' : exportEmptyMessage,
  messageIsError: false,
  text,
  visible: true,
})

export const canExport = (dialog: Readonly<ExportDialogState>): boolean => dialog.visible && dialog.text.length > 0

export const setExportDialogError = (dialog: Readonly<ExportDialogState>, message: string): ExportDialogState => ({
  ...dialog,
  message,
  messageIsError: true,
})
