import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.follow-up-resumes-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveCount(1)
  await expect(firstStatus).toHaveText('Done')

  await submitPrompt(Command, 'Follow-up question')

  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const followUpOutput = outputs.nth(1)
  await expect(outputs).toHaveCount(2)
  await expect(firstOutput).toHaveText('Mock Claude received: First question')
  await expect(followUpOutput).toHaveText(
    '[resumed session-42] Mock Claude received: Follow-up question',
  )
}
