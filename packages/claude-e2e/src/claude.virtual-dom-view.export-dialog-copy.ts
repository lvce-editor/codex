import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.export-dialog-copy'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command)

  const dialog = Locator('.ClaudeExportDialog')
  const title = Locator('.ClaudeExportTitle')
  const copy = Locator('.ClaudeExportCopy')
  const save = Locator('.ClaudeExportSave')
  const info = Locator('.ClaudeInfoMessage')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')

  await submitPrompt(Command, 'Say hello')
  await expect(output).toHaveText('Mock Claude received: Say hello')
  await expect(status).toHaveText('')

  // Export session opens a dialog with Copy to clipboard and Save to file,
  // like the Claude Code VS Code extension.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await clickButton(Command, 'slash:exportSession')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('Export session')
  await expect(copy).toHaveText('Copy to clipboard')
  await expect(save).toHaveText('Save to file')
  await expect(copy).toHaveJSProperty('disabled', false)
  await expect(save).toHaveJSProperty('disabled', false)

  // Copy puts the chat as plain text on the clipboard and closes the dialog.
  await clickButton(Command, 'copyExport')
  await expect(dialog).toHaveCount(0)
  await expect(info).toHaveText('Copied the session to the clipboard.')
  await ClipBoard.shouldHaveText('> Say hello\n\nMock Claude received: Say hello\n')
}
