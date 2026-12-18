import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-export'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // A folder on disk, which the extension and the editor both read.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const info = Locator('.ClaudeInfoMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessages = Locator('.ClaudeUserMessage')
  const tabs = Locator('.MainTabs')
  const status = Locator('.ClaudeRunStatus')
  const editorRows = Locator('.EditorRow')
  const firstEditorRow = editorRows.nth(0)
  const thirdEditorRow = editorRows.nth(2)

  // An empty chat has nothing to export.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await expect(selected).toHaveText('Export session')
  await KeyBoard.press('Enter')
  await expect(info).toHaveText('There is no conversation to export yet.')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await expect(status).toHaveText('Done')

  // Export session saves the chat as plain text in the workspace and opens it.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await clickButton(Command, 'slash:exportSession')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(info).toContainText('Exported the session to claude-session-')
  await expect(tabs).toContainText('claude-session-')
  await expect(firstEditorRow).toHaveText('> First chat')
  await expect(thirdEditorRow).toHaveText('Mock Claude received: First chat')
  await Main.closeAllEditors()
  await expect(tabs).toHaveCount(0)

  // Sending /export with the menu closed exports too, without asking Claude.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await Command.executeExtensionCommand('claude.submit')
  await expect(tabs).toContainText('claude-session-')
  await expect(userMessages).toHaveCount(1)
}
