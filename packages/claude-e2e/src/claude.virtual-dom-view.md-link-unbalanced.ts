import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-link-unbalanced'

const reply = 'Broken [text](https://a.b/c_(d here.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the broken link')

  // The unbalanced link stays text, and the reply still renders.
  const text = Locator('.ClaudeAssistantText')
  await expect(text).toContainText('Broken [text](https://a.b/c_(d here.')
  const links = text.locator('.ClaudeMarkdownLink')
  await expect(links).toHaveCount(0)
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)
}
