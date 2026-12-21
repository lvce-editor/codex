import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  expectParagraphs,
  longAnswerChunks,
  reportTranscriptScroll,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-button-no-dot-idle'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 10,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const dot = Locator('.ClaudeJumpToLatestDot')
  const status = Locator('.ClaudeRunStatus')
  const running = Locator('.ClaudeRunStatusRunning')
  await expectParagraphs(expect, output, 1, 60)
  await expect(status).toHaveText('')
  await expect(running).toHaveCount(0)

  // The turn ended before the user scrolled up, so nothing new arrives below:
  // the button shows without a dot.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toHaveCount(1)
  await expect(dot).toHaveCount(0)

  // Scrolling within the transcript does not add a dot either.
  await reportTranscriptScroll(Command, 1000, 5000, 300)
  await expect(jump).toHaveCount(1)
  await expect(dot).toHaveCount(0)
}
