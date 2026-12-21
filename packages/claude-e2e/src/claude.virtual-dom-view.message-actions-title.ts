import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions-title'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  await submitPrompt(Command, 'First question')

  // The button is titled like the Claude Code VS Code extension and sits
  // left of the prompt box, not inside it.
  const actionsButton = Locator('.ClaudeMessageActionsButton')
  await expect(actionsButton).toBeVisible()
  await expect(actionsButton).toHaveAttribute('title', 'Fork or rewind')
  const rowButtons = Locator('.ClaudeUserMessageRow > .ClaudeMessageActionsButton')
  const boxButtons = Locator('.ClaudeUserMessage .ClaudeMessageActionsButton')
  await expect(rowButtons).toHaveCount(1)
  await expect(boxButtons).toHaveCount(0)
}
