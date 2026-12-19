import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-rename'

// The /rename command of the Claude CLI names the session. The name replaces
// the generated title in the header and in the session history.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    aiTitle: 'Add multiply',
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const historyTitle = Locator('.ClaudeHistoryItemTitle')

  await submitPrompt(Command, 'Add a multiply function')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function')
  await expect(title).toHaveText('Add multiply')

  await submitPrompt(Command, '/rename Multiply helper')
  await expect(outputs).toHaveCount(2)
  await expect(title).toHaveText('Multiply helper')
  await expect(title).toHaveAttribute('title', 'Multiply helper')

  await clickButton(Command, 'toggleHistory')
  await expect(historyTitle).toHaveText('Multiply helper')
}
