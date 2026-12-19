import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-after-turn'

// Like the Claude Code VS Code extension, the header shows the title that the
// Claude CLI generated for the session after the first turn.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    aiTitle: 'Add multiply',
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const historyTitle = Locator('.ClaudeHistoryItemTitle')
  await expect(title).toHaveText('Claude Code')

  await submitPrompt(Command, 'Add an exported multiply function to math.js')
  await expect(outputs).toHaveText('Mock Claude received: Add an exported multiply function to math.js')
  await expect(title).toHaveText('Add multiply')
  await expect(title).toHaveAttribute('title', 'Add multiply')

  // A follow-up prompt keeps the title.
  await submitPrompt(Command, 'Also add divide')
  await expect(outputs).toHaveCount(2)
  await expect(title).toHaveText('Add multiply')

  // The session history uses the same title.
  await clickButton(Command, 'toggleHistory')
  await expect(historyTitle).toHaveText('Add multiply')
}
