import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-once'

// The title is asked from the Claude CLI once per session. A later turn keeps
// the title, even when the CLI would give another one.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    generatedTitles: ['Multiply helper', 'Other title'],
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'Add a multiply function to math.js')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function to math.js')
  await expect(title).toHaveText('Multiply helper')

  await submitPrompt(Command, 'Also add divide')
  await expect(outputs).toHaveCount(2)
  await expect(title).toHaveText('Multiply helper')
}
