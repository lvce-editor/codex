import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, reportTranscriptScroll, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-button-dot'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 50,
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const hiddenJump = Locator('.ClaudeJumpToLatestHidden')
  const dot = Locator('.ClaudeJumpToLatestDot')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  // The transcript follows the output: the button is there, faded out.
  await expect(hiddenJump).toHaveCount(1)
  await expect(hiddenJump).toHaveCSS('opacity', '0')
  await expect(hiddenJump).toHaveCSS('visibility', 'hidden')
  await expect(jump).toHaveCount(0)
  await expect(dot).toHaveCount(0)

  // The user scrolls up while Claude is still writing. The round button
  // fades in, and the output that arrives below shows a dot on it.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toHaveCount(1)
  await expect(jump).toHaveAttribute('title', 'Jump to bottom')
  await expect(jump).toHaveCSS('border-radius', '50%')
  await expect(jump).toHaveCSS('transition-duration', '0.15s, 0s')
  await expect(dot).toHaveCount(1)
  await expect(output).toContainText('Paragraph 10 of the long answer.')
  await expect(dot).toHaveCount(1)

  // Once the turn ended, no more output arrives: the button stays, without
  // the dot.
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(jump).toHaveCount(1)
  await expect(dot).toHaveCount(0)
}
