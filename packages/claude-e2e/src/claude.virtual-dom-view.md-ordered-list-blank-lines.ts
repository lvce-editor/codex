import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-ordered-list-blank-lines'

const reply = ['1. a', '', '2. b', '', '3. c'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'List the steps')

  const text = Locator('.ClaudeAssistantText')
  const lists = text.locator('ol.ClaudeMarkdownList')
  const items = text.locator('ol.ClaudeMarkdownList > li')
  // Blank lines between items do not split the list, so all three items share one <ol>.
  await expect(lists).toHaveCount(1)
  await expect(items).toHaveCount(3)
}
