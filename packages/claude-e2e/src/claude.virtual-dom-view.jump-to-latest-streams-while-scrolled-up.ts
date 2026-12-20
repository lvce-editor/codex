import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  expectParagraphs,
  longAnswerChunks,
  reportTranscriptScroll,
  scrollTranscript,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-streams-while-scrolled-up'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 30,
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatest')
  const status = Locator('.ClaudeRunStatus')
  await expectParagraphs(expect, output, 1, 20)
  await expect(jump).toHaveCount(0)

  // The user scrolls up while Claude writes. Once the view knows, its renders
  // no longer scroll the transcript to the end. A render that started before
  // can still do so, so the transcript is scrolled only after the next
  // paragraphs: then it stays at its first line, and its scroll event tells
  // the view again that the transcript does not show the end.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  await expectParagraphs(expect, output, 21, 22)
  await scrollTranscript(Command, 0)
  await expect(jump).toBeVisible()

  // The view keeps rendering the output that arrives meanwhile, up to the last
  // paragraph, and leaves the transcript where the user scrolled to.
  await expectParagraphs(expect, output, 23, 60, async () => {
    await expect(jump).toHaveCount(1)
  })
  await expect(status).toHaveText('Running…')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(output).toContainText('Paragraph 60 of the long answer.')
  await expect(jump).toHaveCount(1)
}
