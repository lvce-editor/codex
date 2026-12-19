import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-blockquote'

const reply = '> quote with **bold**'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Quote something')

  const text = Locator('.ClaudeAssistantText')
  const quote = text.locator('.ClaudeMarkdownBlockquote')
  await expect(quote).toHaveCount(1)
  await expect(quote).toHaveText('quote with bold')
  const bold = quote.locator('strong')
  await expect(bold).toHaveText('bold')
  // The `>` marker is not shown as text.
  await expect(text).toHaveText('quote with bold')
}
