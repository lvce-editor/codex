import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-generated'

// When the Claude CLI has not named the session after the first turn, the
// view asks it for a title from the first prompt. The header shows that title
// instead of the prompt.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    generatedTitles: ['Multiply helper'],
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'Add a multiply function to math.js')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function to math.js')
  await expect(title).toHaveText('Multiply helper')
  await expect(title).toHaveAttribute('title', 'Multiply helper')
}
