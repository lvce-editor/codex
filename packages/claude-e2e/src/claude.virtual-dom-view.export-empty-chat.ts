import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.export-empty-chat'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const dialog = Locator('.ClaudeExportDialog')
  const message = Locator('.ClaudeExportMessage')
  const copy = Locator('.ClaudeExportCopy')
  const save = Locator('.ClaudeExportSave')
  const tabs = Locator('.MainTabs')
  const userMessages = Locator('.ClaudeUserMessage')

  // In an empty chat the dialog says that there is nothing to export, and
  // Copy and Save are disabled.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await expect(selected).toHaveText('Export session')
  await KeyBoard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(message).toHaveText('There is no conversation to export yet.')
  await expect(copy).toHaveJSProperty('disabled', true)
  await expect(save).toHaveJSProperty('disabled', true)
  await expect(userMessages).toHaveCount(0)

  // Escape closes the dialog without writing anything.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(tabs).toHaveCount(0)

  // The Close button closes it as well.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await KeyBoard.press('Enter')
  await expect(dialog).toBeVisible()
  await clickButton(Command, 'closeExportDialog')
  await expect(dialog).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
}
