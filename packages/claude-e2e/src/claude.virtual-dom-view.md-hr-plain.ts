import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-hr-plain'

const reply = ['a', '', '---', '', 'b'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Split the text')

  const text = Locator('.ClaudeAssistantText')
  const rule = text.locator('hr.ClaudeMarkdownRule')
  const paragraphs = text.locator('.ClaudeMarkdownParagraph')
  await expect(rule).toHaveCount(1)
  await expect(paragraphs).toHaveCount(2)
  const first = paragraphs.nth(0)
  const second = paragraphs.nth(1)
  await expect(first).toHaveText('a')
  await expect(second).toHaveText('b')
}
