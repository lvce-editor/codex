import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-footnote-missing-def'

const reply = 'The claim needs a source[^2].'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Cite the claim')

  const text = Locator('.ClaudeAssistantText')
  const reference = text.locator('.ClaudeFootnoteRef')
  const footnotes = text.locator('.ClaudeFootnotes')
  await expect(text).toHaveText('The claim needs a source[^2].')
  await expect(reference).toHaveCount(0)
  await expect(footnotes).toHaveCount(0)
}
