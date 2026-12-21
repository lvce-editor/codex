import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-footnote-missing'

const reply = ['Defined[^1] and missing[^2].', '', '[^1]: The note.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Cite your sources')

  const text = Locator('.ClaudeAssistantText')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  const references = text.locator('.ClaudeFootnoteLink')
  const items = text.locator('.ClaudeFootnotesList li')
  const note = Locator('#ClaudeFootnote-run-1-0-note-1')

  // [^2] has no definition: it stays text and links nowhere. [^1] still links.
  await expect(paragraph).toHaveText('Defined1 and missing[^2].')
  await expect(references).toHaveCount(1)
  await expect(references).toHaveText('1')
  await expect(items).toHaveCount(1)
  await expect(items).toHaveText('The note.↩')
  await clickButton(Command, 'footnote:ClaudeFootnote-run-1-0-note-1')
  await expect(note).toBeFocused()
}
