import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-link-autolink'

const reply = 'See https://example.com/docs. Details follow.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the docs URL')

  const text = Locator('.ClaudeAssistantText')
  const link = text.locator('.ClaudeMarkdownLink')
  // The sentence punctuation after the URL is not part of the link.
  await expect(link).toHaveCount(1)
  await expect(link).toHaveText('https://example.com/docs')
  await expect(link).toHaveAttribute('title', 'https://example.com/docs')
  await expect(text).toContainText('See https://example.com/docs. Details follow.')
}
