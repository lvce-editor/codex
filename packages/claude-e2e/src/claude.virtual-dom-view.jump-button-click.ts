import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  checkTranscriptAtBottom,
  clickButton,
  expectParagraphs,
  longAnswerChunks,
  reportTranscriptScroll,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-button-click'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 30,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const hiddenJump = Locator('.ClaudeJumpToLatestHidden')
  const dot = Locator('.ClaudeJumpToLatestDot')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toHaveCount(1)
  await expect(dot).toHaveCount(1)

  // The button scrolls to the latest output and fades out, without its dot.
  await clickButton(Command, 'jumpToLatest')
  await expect(hiddenJump).toHaveCount(1)
  await expect(jump).toHaveCount(0)
  await expect(dot).toHaveCount(0)

  // The transcript follows the rest of the answer, and ends at its last line.
  await expectParagraphs(expect, output, 4, 60, async () => {
    await expect(jump).toHaveCount(0)
  })
  await expect(status).toHaveText('')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(hiddenJump).toHaveCount(1)
  await expect(jump).toHaveCount(0)
  await expect(dot).toHaveCount(0)
}
