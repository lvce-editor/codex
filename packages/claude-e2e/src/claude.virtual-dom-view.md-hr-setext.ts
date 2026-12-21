// cspell:ignore setext
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-hr-setext'

const reply = ['Title', '---'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show a title')

  const text = Locator('.ClaudeAssistantText')
  // A dash underline makes a level 2 heading, which renders with the level 2 heading class.
  const heading = text.locator('.ClaudeMarkdownHeading2')
  const rule = text.locator('hr.ClaudeMarkdownRule')
  await expect(heading).toHaveCount(1)
  await expect(heading).toHaveText('Title')
  await expect(rule).toHaveCount(0)
  const paragraphs = text.locator('.ClaudeMarkdownParagraph')
  await expect(paragraphs).toHaveCount(0)
}
