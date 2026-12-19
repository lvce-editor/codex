import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, reportTranscriptScroll, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-appears'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(40),
    delayMs: 50,
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatest')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  // The transcript follows the output, so there is no button yet.
  await expect(jump).toHaveCount(0)

  // The user scrolls up while Claude is still writing.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  await expect(jump).toHaveText('Jump to latest')

  // More output does not take the user back down, so the button stays. Each
  // expectation waits for only ten more paragraphs, because slow machines
  // stream them slower than every 50ms.
  for (const paragraph of [10, 20, 30, 40]) {
    await expect(output).toContainText(`Paragraph ${paragraph} of the long answer.`)
    await expect(jump).toHaveCount(1)
  }

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(jump).toHaveCount(1)
}
