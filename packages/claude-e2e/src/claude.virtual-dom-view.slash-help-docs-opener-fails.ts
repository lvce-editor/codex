import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  expectOpenedWebPages,
  focusPrompt,
  setPrompt,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-help-docs-opener-fails'

const reply = 'Hello there'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
    openWebPageError: 'No browser was found',
  })

  const menu = Locator('.ClaudeSlashMenu')
  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const error = Locator('.ClaudeErrorMessage')
  const answer = Locator('.ClaudeAssistantText')

  // The browser cannot open the documentation: the error names the page.
  await focusPrompt(Command)
  await setPrompt(Command, '/docs')
  await expect(selected).toHaveText('View help docs')
  await KeyBoard.press('Enter')
  await expect(error).toHaveText('Could not open https://code.claude.com/docs/en/overview: No browser was found')
  await expectOpenedWebPages(Command, ['https://code.claude.com/docs/en/overview'])
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')

  // The prompt still sends messages, and a new message clears the error.
  await submitPrompt(Command, 'Hi')
  await expect(answer).toHaveText(reply)
  await expect(error).toHaveCount(0)
}
