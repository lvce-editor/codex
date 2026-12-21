import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-history'

// The title generated for a chat is the title of the chat in the session
// history, like the title in the header.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    generatedTitles: ['Multiply helper'],
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const historyTitle = Locator('.ClaudeHistoryItemTitle')

  await submitPrompt(Command, 'Add a multiply function to math.js')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function to math.js')
  await expect(title).toHaveText('Multiply helper')

  await clickButton(Command, 'toggleHistory')
  await expect(historyTitle).toHaveText('Multiply helper')
}
