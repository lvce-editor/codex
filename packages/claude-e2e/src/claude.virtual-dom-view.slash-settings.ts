import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-settings'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const searchInput = Locator('.SettingsSearchInput')

  // Extension settings opens the settings, filtered to the Claude settings.
  await focusPrompt(Command)
  await setPrompt(Command, '/extension')
  await expect(selected).toHaveText('Extension settings')
  await KeyBoard.press('Enter')
  await expect(searchInput).toBeVisible()
  await expect(searchInput).toHaveValue('claude.')
}
