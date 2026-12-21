import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.retry-with-attachment'

export const test: Test = async ({ Command, expect, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
    promptEvents: [apiErrorEvents('overloaded', 'Overloaded')],
  })
  const quickPickItems = Locator('.QuickPickItem')
  const userAttachments = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')
  const output = Locator('.ClaudeAssistantText')
  const retry = Locator('.ClaudeRetryButton')

  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:attachFile')
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('src/main.ts')

  await submitPrompt(Command, 'Explain')
  await expect(userAttachments).toHaveCount(1)
  await expect(retry).toHaveCount(1)

  await clickButton(Command, 'retryEntry:run-1')

  // The retry sends the prompt with the file that was attached to it.
  await expect(userAttachments).toHaveCount(2)
  await expect(output).toContainText('@src/main.ts')
}
