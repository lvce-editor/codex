import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-heading-order'

const reply = ['# One', '## Two', '### Three', '#### Four', '##### Five', 'Body text'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show headings')

  const text = Locator('.ClaudeAssistantText')
  const headings = text.locator('.ClaudeMarkdownHeading')
  await expect(headings).toHaveCount(5)
  const h1 = headings.nth(0)
  const h2 = headings.nth(1)
  const h3 = headings.nth(2)
  const h4 = headings.nth(3)
  const h5 = headings.nth(4)
  await expect(h5).toHaveText('Five')
  // Each level steps down until H4, which is the size of the 13px body text.
  await expect(h1).toHaveCSS('font-size', '16.9px')
  await expect(h2).toHaveCSS('font-size', '15.6px')
  await expect(h3).toHaveCSS('font-size', '14.3px')
  await expect(h4).toHaveCSS('font-size', '13px')
  await expect(h5).toHaveCSS('font-size', '13px')
}
