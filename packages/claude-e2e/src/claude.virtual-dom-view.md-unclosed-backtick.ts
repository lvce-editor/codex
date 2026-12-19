import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-unclosed-backtick'

const reply = 'A single ` in text and **bold** after it.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show a stray backtick')

  const text = Locator('.ClaudeAssistantText')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  const bold = text.locator('strong')
  const inlineCode = text.locator('.ClaudeInlineCode')
  // A lone backtick is literal text and does not disturb the rest of the paragraph.
  await expect(paragraph).toHaveText('A single ` in text and bold after it.')
  await expect(bold).toHaveText('bold')
  await expect(inlineCode).toHaveCount(0)
}
