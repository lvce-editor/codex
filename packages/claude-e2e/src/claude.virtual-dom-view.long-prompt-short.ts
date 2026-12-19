import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.long-prompt-short'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  await submitPrompt(Command, 'Fix the bug in main.ts')

  const userMessage = Locator('.ClaudeUserMessage')
  const userMessageText = Locator('.ClaudeUserMessageText')
  await expect(userMessage).toHaveText('Fix the bug in main.ts')
  // Without a clamp the line clamp is none.
  await expect(userMessageText).toHaveCSS('webkitLineClamp', 'none')
  // A short prompt is shown in full, so it has no toggle.
  const toggle = Locator('.ClaudeUserMessageToggle')
  await expect(toggle).toHaveCount(0)
}
