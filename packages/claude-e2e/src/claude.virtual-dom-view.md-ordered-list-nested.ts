import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-ordered-list-nested'

const reply = ['1. a', '   - x', '2. b', '3. c'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'List the steps')

  const text = Locator('.ClaudeAssistantText')
  const list = text.locator('ol.ClaudeMarkdownList')
  const items = text.locator('ol.ClaudeMarkdownList > li')
  const nestedBullets = text.locator('ol.ClaudeMarkdownList li ul.ClaudeMarkdownList > li')
  // The ordered list stays one list after the nested bullet, so all three items share one <ol>.
  await expect(list).toHaveCount(1)
  await expect(items).toHaveCount(3)
  await expect(nestedBullets).toHaveText('x')
  const lastItem = items.nth(2)
  await expect(lastItem).toHaveText('c')
}
