import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { expectOpenedWebPages, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-help-docs-opens'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const error = Locator('.ClaudeErrorMessage')

  // View help docs opens the documentation in the browser, like a link in an
  // answer, instead of an app window of the editor.
  await focusPrompt(Command)
  await setPrompt(Command, '/docs')
  await expect(selected).toHaveText('View help docs')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expectOpenedWebPages(Command, ['https://code.claude.com/docs/en/overview'])
  await expect(input).toHaveValue('')
  await expect(error).toHaveCount(0)
}
