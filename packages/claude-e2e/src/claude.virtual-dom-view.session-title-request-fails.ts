import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-request-fails'

// When the Claude CLI fails to generate a title, the first prompt stays the
// title of the chat, and no error is shown for it.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    generatedTitleError: 'generate_session_title: request failed',
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const errors = Locator('.ClaudeErrorBanner')

  await submitPrompt(Command, 'Add a multiply function to math.js')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function to math.js')
  await expect(title).toHaveText('Add a multiply function to math.js')
  await expect(title).toHaveAttribute('title', 'Add a multiply function to math.js')
  await expect(errors).toHaveCount(0)
}
