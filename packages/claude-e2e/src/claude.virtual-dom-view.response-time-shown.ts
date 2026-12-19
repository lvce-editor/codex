import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-time-shown'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const promptTimes = Locator('.ClaudeMessageTimePrompt')
  const answerTimes = Locator('.ClaudeMessageTimeAnswer')
  const statuses = Locator('.ClaudeRunStatus')
  await expect(promptTimes).toHaveCount(0)

  // The time of the turn, for example "3:38 PM", is shown on its prompt. The
  // time under the answer appears once the turn has finished. The current
  // time changes, so the test only checks that it is a time of the day.
  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveCount(1)
  await expect(promptTimes).toHaveCount(1)
  await expect(answerTimes).toHaveCount(1)
  const firstPromptTime = promptTimes.nth(0)
  const firstAnswerTime = answerTimes.nth(0)
  await expect(firstPromptTime).toContainText(':')
  await expect(firstAnswerTime).toContainText(':')

  // A follow-up prompt shows its own time.
  await submitPrompt(Command, 'Follow-up question')
  await expect(statuses).toHaveCount(2)
  await expect(promptTimes).toHaveCount(2)
  await expect(answerTimes).toHaveCount(2)
}
