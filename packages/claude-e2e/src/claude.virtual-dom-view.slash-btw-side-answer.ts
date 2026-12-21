import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-btw-side-answer'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const followUpOutput = outputs.nth(1)
  const statuses = Locator('.ClaudeRunStatus')
  const input = Locator('.ClaudeInput')
  const sideCard = Locator('.ClaudeSideQuestion')
  const sideTitle = Locator('.ClaudeSideQuestionTitle')
  const sidePrompt = Locator('.ClaudeSideQuestionPrompt')
  const sideAnswer = Locator('.ClaudeSideQuestionAnswer')

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveText('')
  await expect(firstOutput).toHaveText('Mock Claude received: First question')

  // Like the Claude Code VS Code extension, /btw asks a side question. Claude
  // answers it in a separate request that knows the conversation, and the
  // answer shows in a side card.
  await submitPrompt(Command, '/btw what is 2+2')
  await expect(sideCard).toBeVisible()
  await expect(sideTitle).toHaveText('Side question')
  await expect(sidePrompt).toHaveText('what is 2+2')
  await expect(sideAnswer).toHaveText('[forked session-42 at mock-reply-mock-prompt-1] Mock Claude received: what is 2+2')
  await expect(input).toHaveValue('')

  // The main transcript is unchanged.
  await expect(userMessages).toHaveCount(1)
  await expect(userMessages).toHaveText('First question')
  await expect(outputs).toHaveCount(1)
  await expect(firstOutput).toHaveText('Mock Claude received: First question')

  // The side card can be dismissed.
  await clickButton(Command, 'dismissSideQuestion')
  await expect(sideCard).toHaveCount(0)

  // The chat continues its own session, without the side question.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[session session-42, prompt 2] Mock Claude received: Follow-up')
}
