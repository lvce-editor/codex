import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  compactBoundaryEvent,
  compactSummaryEvent,
  mockContextUsage,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-dialog-compact'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    contextUsage: mockContextUsage,
    // The first prompt is answered, and /compact compacts the conversation.
    promptEvents: [
      [...textEvents('Hello! How can I help?'), successResult('Hello! How can I help?')],
      [compactBoundaryEvent('manual', 36_100), compactSummaryEvent('The user said hello.'), successResult('')],
    ],
  })

  const dialog = Locator('.ClaudeContextDialog')
  const compact = Locator('.ClaudeContextCompact')
  const userMessages = Locator('.ClaudeUserMessage')
  const lastPrompt = Locator('.ClaudeUserMessageText').nth(1)
  const assistantMessages = Locator('.ClaudeAssistantText')
  const boundary = Locator('.ClaudeCompactBoundary')
  const boundaryLabel = boundary.locator('.ClaudeCompactLabel')

  await submitPrompt(Command, 'Say hello.')
  await expect(assistantMessages).toHaveCount(1)

  await submitPrompt(Command, '/context')
  await expect(dialog).toBeVisible()
  await expect(compact).toHaveText('Compact')

  // Compact closes the dialog and sends /compact to the Claude CLI.
  await clickButton(Command, 'compactContext')
  await expect(dialog).toHaveCount(0)
  await expect(userMessages).toHaveCount(2)
  await expect(lastPrompt).toHaveText('/compact')
  await expect(boundary).toHaveCount(1)
  await expect(boundaryLabel).toHaveText('Compacted · manual · from 36k tokens')
}
