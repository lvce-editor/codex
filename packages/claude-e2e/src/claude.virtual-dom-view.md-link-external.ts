import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  expectOpenedWebPages,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-link-external'

const reply = 'Read [docs](https://example.com) for details.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Link the docs')

  const text = Locator('.ClaudeAssistantText')
  const link = text.locator('.ClaudeMarkdownLink')
  await expect(link).toHaveText('docs')
  await expect(link).toHaveAttribute('title', 'https://example.com')
  await expect(text).toContainText('Read docs for details.')

  // The click opens the link in the browser, like View help docs. A failure to
  // open it is shown as an error below the prompt.
  await clickButton(Command, 'link:https://example.com')
  await expectOpenedWebPages(Command, ['https://example.com'])
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)
}
