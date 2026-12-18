import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-links'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const errors = Locator('.ClaudeErrorMessage')

  // View help docs and Report a problem open their web page outside of the
  // editor, so the test only checks that they run without an error.
  await focusPrompt(Command)
  await setPrompt(Command, '/docs')
  await expect(selected).toHaveText('View help docs')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(errors).toHaveCount(0)

  await focusPrompt(Command)
  await setPrompt(Command, '/report')
  await expect(selected).toHaveText('Report a problem')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(errors).toHaveCount(0)
}
