import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  longAnswerChunks,
  measureTranscriptScroll,
  reportTranscriptScroll,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-hidden-at-bottom'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A short chat fits in the view.
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  const jump = Locator('.ClaudeJumpToLatest')
  const output = Locator('.ClaudeAssistantText')
  await expect(status).toHaveText('Done')
  await measureTranscriptScroll(Locator)
  await expect(jump).toHaveCount(0)
  // A scroll event at the real position hides a button left from a scroll up.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  await measureTranscriptScroll(Locator)
  await expect(jump).toHaveCount(0)

  // A long answer that the transcript followed ends at its last line.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 20,
  })
  await submitPrompt(Command, 'Write a long answer')
  await expect(output).toContainText('Paragraph 30 of the long answer.')
  await expect(output).toContainText('Paragraph 60 of the long answer.')
  await expect(status).toHaveText('Done')
  await measureTranscriptScroll(Locator)
  await expect(jump).toHaveCount(0)
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  await measureTranscriptScroll(Locator)
  await expect(jump).toHaveCount(0)
}
