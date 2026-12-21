import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  checkTranscriptAtBottom,
  longAnswerChunks,
  promptLines,
  setPrompt,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.composer-grow-transcript-at-bottom'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(40),
  })
  await submitPrompt(Command, 'Write a long answer')

  const input = Locator('.ClaudeInput')
  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toContainText('Paragraph 40 of the long answer.')
  await expect(status).toHaveText('')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)

  // The prompt grows above the end of the transcript, which still shows its
  // last line.
  await setPrompt(Command, promptLines(12))
  await expect(input).toHaveCSS('height', '248px')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)

  // Also when it shrinks again.
  await setPrompt(Command, promptLines(2))
  await expect(input).toHaveCSS('height', '53px')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)

  // The tests share one page.
  await setPrompt(Command, '')
}
