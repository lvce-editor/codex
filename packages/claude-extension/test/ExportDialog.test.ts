import { expect, test } from '@jest/globals'
import {
  canExport,
  closedExportDialog,
  exportEmptyMessage,
  getSavedExportMessage,
  openExportDialog,
  setExportDialogError,
  type ExportDialogState,
} from '../src/parts/ExportDialog/ExportDialog.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { renderExportDialog } from '../src/parts/RenderExportDialog/RenderExportDialog.ts'

const findNodes = (dialog: Readonly<ExportDialogState>, name: string): readonly Readonly<Record<string, unknown>>[] =>
  flatten(renderExportDialog(dialog)).filter((node) => node.name === name)

const hasText = (dialog: Readonly<ExportDialogState>, text: string): boolean => flatten(renderExportDialog(dialog)).some((node) => node.text === text)

test('opening the dialog keeps the chat text and has no message', () => {
  expect(openExportDialog('> Hi\n')).toStrictEqual({ message: '', messageIsError: false, text: '> Hi\n', visible: true })
})

test('an empty chat says that there is nothing to export', () => {
  const dialog = openExportDialog('')
  expect(dialog).toMatchObject({ message: exportEmptyMessage, messageIsError: false, visible: true })
  expect(canExport(dialog)).toBe(false)
})

test('copy and save need an open dialog with text', () => {
  expect(canExport(closedExportDialog)).toBe(false)
  expect(canExport({ ...closedExportDialog, text: '> Hi\n' })).toBe(false)
  expect(canExport(openExportDialog('> Hi\n'))).toBe(true)
})

test('an error keeps the text, so that the user can try again', () => {
  expect(setExportDialogError(openExportDialog('> Hi\n'), 'Disk full')).toStrictEqual({
    message: 'Disk full',
    messageIsError: true,
    text: '> Hi\n',
    visible: true,
  })
})

test('the saved message names the file', () => {
  expect(getSavedExportMessage('claude-session-2026-12-08-090501.txt')).toBe('Saved the session to claude-session-2026-12-08-090501.txt.')
})

test('the closed dialog renders a hidden overlay without its buttons', () => {
  const nodes = flatten(renderExportDialog(closedExportDialog))
  expect(nodes).toHaveLength(1)
  expect(nodes[0]).toMatchObject({ className: 'ClaudeDialogOverlayHidden' })
})

test('the open dialog offers copy, save and close', () => {
  const dialog = openExportDialog('> Hi\n')
  expect(findNodes(dialog, 'copyExport')[0]?.disabled).toBeUndefined()
  expect(findNodes(dialog, 'saveExport')[0]?.disabled).toBeUndefined()
  // The close button in the header and the Close button.
  expect(findNodes(dialog, 'closeExportDialog')).toHaveLength(1)
  expect(findNodes(dialog, 'doneExportDialog')).toHaveLength(1)
  expect(hasText(dialog, 'Export session')).toBe(true)
  expect(hasText(dialog, 'Copy to clipboard')).toBe(true)
  expect(hasText(dialog, 'Save to file')).toBe(true)
})

test('the dialog of an empty chat disables copy and save and shows the message', () => {
  const dialog = openExportDialog('')
  expect(findNodes(dialog, 'copyExport')[0]).toMatchObject({ disabled: true })
  expect(findNodes(dialog, 'saveExport')[0]).toMatchObject({ disabled: true })
  expect(findNodes(dialog, 'doneExportDialog')[0]?.disabled).toBeUndefined()
  expect(hasText(dialog, exportEmptyMessage)).toBe(true)
})

test('an error message is rendered as an error', () => {
  const dialog = setExportDialogError(openExportDialog('> Hi\n'), 'Disk full')
  const nodes = flatten(renderExportDialog(dialog))
  expect(nodes.find((node) => node.className === 'ClaudeExportMessage ClaudeExportError')).toBeDefined()
})
