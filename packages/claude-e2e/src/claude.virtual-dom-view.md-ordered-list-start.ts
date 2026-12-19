import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-ordered-list-start'

const reply = ['3. a', '4. b'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Continue the plan')

  const text = Locator('.ClaudeAssistantText')
  const list = text.locator('ol.ClaudeMarkdownList')
  const items = text.locator('ol.ClaudeMarkdownList > li')
  // The list starts at 3, so its start attribute is 3 and it has two items.
  await expect(list).toHaveAttribute('start', '3')
  await expect(items).toHaveCount(2)
}
