import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  checkTranscriptAtBottom,
  longAnswerMessages,
  scrollTranscript,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.auto-scroll-resume-at-bottom'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Claude writes three long messages, with a pause before each event.
  await useMockDataAndShowClaude(Command, {
    delayMs: 300,
    events: longAnswerMessages(3, 30),
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const transcript = Locator('.ClaudeTranscript')
  const outputs = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const status = Locator('.ClaudeRunStatus')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  const thirdOutput = outputs.nth(2)
  await expect(firstOutput).toContainText('Paragraph 30 of message 1.')

  // The user scrolls up, and the transcript stops following the output.
  await scrollTranscript(Command, 0)
  await expect(jump).toBeVisible()
  await expect(secondOutput).toContainText('Paragraph 30 of message 2.')
  await expect(transcript).toHaveJSProperty('scrollTop', 0)

  // Then the user scrolls back down to the last line, so the scroll event
  // hides the button.
  await scrollTranscript(Command, Number.MAX_SAFE_INTEGER)
  await expect(jump).toHaveCount(0)

  // Following resumes: later output keeps the transcript at its last line.
  await expect(thirdOutput).toContainText('Paragraph 30 of message 3.')
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
