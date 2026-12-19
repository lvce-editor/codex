import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-blockquote-nested'

const reply = '>> nested'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Quote something nested')

  const text = Locator('.ClaudeAssistantText')
  // Both quote levels carry the same class; the inner one is nested inside the outer one.
  const quotes = text.locator('.ClaudeMarkdownBlockquote')
  const nested = text.locator('.ClaudeMarkdownBlockquote .ClaudeMarkdownBlockquote')
  await expect(quotes).toHaveCount(2)
  await expect(nested).toHaveCount(1)
  await expect(nested).toHaveText('nested')
}
