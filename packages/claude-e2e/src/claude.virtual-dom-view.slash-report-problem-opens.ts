import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { expectOpenedWebPages, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-report-problem-opens'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const error = Locator('.ClaudeErrorMessage')

  // Report a problem opens a new issue in the browser.
  await focusPrompt(Command)
  await setPrompt(Command, '/report')
  await expect(selected).toHaveText('Report a problem')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expectOpenedWebPages(Command, ['https://github.com/lvce-editor/codex/issues/new'])
  await expect(input).toHaveValue('')
  await expect(error).toHaveCount(0)
}
