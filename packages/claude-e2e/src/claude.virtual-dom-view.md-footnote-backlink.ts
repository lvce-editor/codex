// cspell:ignore backlink
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-footnote-backlink'

// The reference is at the top of an answer that is taller than the view, and
// its note is at the end.
const paragraphs = Array.from({ length: 60 }, (_, index) => `Paragraph ${index + 1} of the long answer.`)
const reply = ['The result is ready[^1].', '', ...paragraphs.flatMap((paragraph) => [paragraph, '']), '[^1]: The footnote.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Is it ready?')

  const moreBelow = Locator('.ClaudeTranscriptMoreBelow')
  const reference = Locator('#ClaudeFootnote-run-1-0-ref-1')
  const note = Locator('#ClaudeFootnote-run-1-0-note-1')
  const backLink = note.locator('.ClaudeFootnoteBackLink')
  await expect(note).toHaveText('The footnote.↩')
  await expect(backLink).toHaveAttribute('title', 'Back to reference')

  // The transcript follows the answer to its end, where the note is.
  await expect(moreBelow).toHaveCount(0)
  await clickButton(Command, 'footnote:ClaudeFootnote-run-1-0-note-1')
  await expect(note).toBeFocused()

  // A click on ↩ in the note scrolls the transcript back up to the reference.
  await clickButton(Command, 'footnote:ClaudeFootnote-run-1-0-ref-1')
  await expect(reference).toBeFocused()
  await expect(moreBelow).toHaveCount(1)

  // And the reference leads to the note again.
  await clickButton(Command, 'footnote:ClaudeFootnote-run-1-0-note-1')
  await expect(note).toBeFocused()
  await expect(moreBelow).toHaveCount(0)
}
