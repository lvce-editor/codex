import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-not-a-table'

const reply = 'Use a | b to pipe output.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'How do I pipe?')

  const text = Locator('.ClaudeAssistantText')
  const tables = text.locator('table')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  await expect(tables).toHaveCount(0)
  await expect(paragraph).toHaveText(reply)
}
