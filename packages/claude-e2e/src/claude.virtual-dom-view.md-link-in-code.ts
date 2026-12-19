import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-link-in-code'

const reply = 'Use `https://example.com` or `[a](https://a.b)` in the config.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the config')

  const text = Locator('.ClaudeAssistantText')
  const code = text.locator('.ClaudeInlineCode')
  const first = code.nth(0)
  const second = code.nth(1)
  await expect(code).toHaveCount(2)
  await expect(first).toHaveText('https://example.com')
  await expect(second).toHaveText('[a](https://a.b)')
  // URLs inside inline code are not links.
  const links = text.locator('.ClaudeMarkdownLink')
  await expect(links).toHaveCount(0)
}
