import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  scrollTranscript,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-footnote-link'

// The reference is at the top of an answer that is taller than the view, and
// its note is at the end.
const paragraphs = Array.from({ length: 60 }, (_, index) => `Paragraph ${index + 1} of the long answer.`)
const reply = ['The result is ready[^1].', '', ...paragraphs.flatMap((paragraph) => [paragraph, '']), '[^1]: The footnote.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Is it ready?')

  const transcript = Locator('.ClaudeTranscript')
  const moreAbove = Locator('.ClaudeTranscriptMoreAbove')
  const reference = Locator('#ClaudeFootnote-run-1-0-ref-1')
  const note = Locator('#ClaudeFootnote-run-1-0-note-1')
  await expect(reference).toHaveText('1')
  await expect(note).toHaveText('The footnote.↩')

  // The user scrolls up to the reference.
  await scrollTranscript(Command, 0)
  await expect(transcript).toHaveJSProperty('scrollTop', 0)
  await expect(moreAbove).toHaveCount(0)

  // A click on [^1] scrolls the transcript down to the note, inside the view.
  await clickButton(Command, 'footnote:ClaudeFootnote-run-1-0-note-1')
  await expect(note).toBeFocused()
  await expect(moreAbove).toHaveCount(1)
}
