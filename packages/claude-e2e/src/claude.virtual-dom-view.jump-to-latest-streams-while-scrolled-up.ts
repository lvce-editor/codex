import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { expectParagraphs, longAnswerChunks, scrollTranscript, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-streams-while-scrolled-up'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Claude writes twenty paragraphs at a time, with a pause in between.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60, 20),
    delayMs: 1000,
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const transcript = Locator('.ClaudeTranscript')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const status = Locator('.ClaudeRunStatus')
  await expectParagraphs(expect, output, 1, 20)
  await expect(jump).toHaveCount(0)

  // During the pause, the user scrolls the transcript to its first line. Its
  // scroll event tells the view that the transcript does not show the end.
  await scrollTranscript(Command, 0)
  await expect(jump).toBeVisible()

  // The view keeps rendering the output that arrives meanwhile, up to the last
  // paragraph, and leaves the transcript where the user scrolled to.
  await expectParagraphs(expect, output, 21, 60, async () => {
    await expect(jump).toHaveCount(1)
  })
  await expect(transcript).toHaveJSProperty('scrollTop', 0)
  await expect(status).toHaveClass('ClaudeRunStatusRunning')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(jump).toHaveCount(1)
}
