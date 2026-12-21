import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { checkTranscriptAtBottom, longAnswerChunks, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.auto-scroll-long-answer'

export const test: Test = async ({ Command, expect, Locator }) => {
  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const status = Locator('.ClaudeRunStatus')

  // Claude streams a 300 line answer, ten lines at a time, and is still
  // working after it.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(300, 10),
    delayMs: 20,
    hang: true,
  })
  await submitPrompt(Command, 'Write a very long answer')
  await expect(output).toContainText('Paragraph 300 of the long answer.')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')

  // The transcript followed the output to its last line.
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')

  // After an answer ends, its last line stays visible.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(300, 10),
    delayMs: 20,
  })
  await submitPrompt(Command, 'Write a very long answer')
  await expect(output).toContainText('Paragraph 300 of the long answer.')
  await expect(status).toHaveText('')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)
}
