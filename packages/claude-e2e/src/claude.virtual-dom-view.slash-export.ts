import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-export'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // A folder on disk, which the extension and the editor both read.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const dialog = Locator('.ClaudeExportDialog')
  const info = Locator('.ClaudeInfoMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessages = Locator('.ClaudeUserMessage')
  const tabs = Locator('.MainTabs')
  const status = Locator('.ClaudeRunStatus')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await expect(status).toHaveText('')

  // Export session opens the export dialog without writing anything.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await clickButton(Command, 'slash:exportSession')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(dialog).toBeVisible()
  await expect(tabs).toHaveCount(0)
  await clickButton(Command, 'closeExportDialog')
  await expect(dialog).toHaveCount(0)

  // Sending /export with the menu closed opens it too, without asking Claude.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await Command.executeExtensionCommand('claude.submit')
  await expect(dialog).toBeVisible()
  await expect(userMessages).toHaveCount(1)

  // Save to file saves the chat as plain text in the workspace and keeps the
  // editor as it was.
  await clickButton(Command, 'saveExport')
  await expect(dialog).toHaveCount(0)
  await expect(info).toContainText('Saved the session to claude-session-')
  await expect(tabs).toHaveCount(0)
}
