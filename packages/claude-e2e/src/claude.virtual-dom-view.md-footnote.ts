import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-footnote'

const reply = ['The result is ready[^1] and tested.', '', '[^1]: The footnote.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Is it ready?')

  const text = Locator('.ClaudeAssistantText')
  const reference = text.locator('.ClaudeFootnoteRef')
  const title = text.locator('.ClaudeFootnotesTitle')
  const items = text.locator('.ClaudeFootnotesList li')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  await expect(reference).toHaveText('1')
  await expect(title).toHaveText('Footnotes')
  await expect(items).toHaveText('The footnote.↩')
  await expect(paragraph).toHaveText('The result is ready1 and tested.')
}
