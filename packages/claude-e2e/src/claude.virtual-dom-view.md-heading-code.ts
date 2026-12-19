import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-heading-code'

const reply = '## Using `add`'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show a heading')

  const text = Locator('.ClaudeAssistantText')
  const heading = text.locator('.ClaudeMarkdownHeading')
  const inlineCode = heading.locator('.ClaudeInlineCode')
  await expect(inlineCode).toHaveText('add')
  await expect(heading).toHaveText('Using add')
}
