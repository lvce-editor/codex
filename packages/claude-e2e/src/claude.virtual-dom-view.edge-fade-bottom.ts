import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerMessages, scrollTranscript, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.edge-fade-bottom'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Three long messages make a transcript that scrolls well beyond one screen.
  await useMockDataAndShowClaude(Command, {
    events: [...longAnswerMessages(3, 30), successResult('Done.')],
  })
  await submitPrompt(Command, 'Write a long answer')

  const moreAbove = Locator('.ClaudeTranscriptMoreAbove')
  const moreBelow = Locator('.ClaudeTranscriptMoreBelow')
  const lastOutput = Locator('.ClaudeAssistantText').nth(2)
  await expect(lastOutput).toContainText('Paragraph 30 of message 3.')

  // The transcript shows its last line, so only its top edge has more content.
  await scrollTranscript(Command, 1_000_000)
  await expect(moreAbove).toHaveCount(1)
  await expect(moreBelow).toHaveCount(0)

  // Scrolled to the top of the chat, the content below the screen fades out.
  await scrollTranscript(Command, 0)
  await expect(moreBelow).toHaveCount(1)
  await expect(moreAbove).toHaveCount(0)

  // In the middle of the chat, both edges fade.
  await scrollTranscript(Command, 200)
  await expect(moreAbove).toHaveCount(1)
  await expect(moreBelow).toHaveCount(1)
}
