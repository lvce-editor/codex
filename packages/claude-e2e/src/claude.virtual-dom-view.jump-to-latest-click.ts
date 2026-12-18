import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  longAnswerChunks,
  measureTranscriptScroll,
  reportTranscriptScroll,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-click'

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
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()

  await clickButton(Command, 'jumpToLatest')
  await expect(jump).toHaveCount(0)

  // Following resumes: the output that arrives later keeps the transcript at
  // its last line.
  await expect(output).toContainText('Paragraph 30 of the long answer.')
  await expect(output).toContainText('Paragraph 60 of the long answer.')
  await expect(jump).toHaveCount(0)
  // Check where the transcript actually is: after a scroll up is reported,
  // a scroll event at the real position hides the button again only at the
  // bottom of the answer.
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  await measureTranscriptScroll(Locator)
  await expect(jump).toHaveCount(0)

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
