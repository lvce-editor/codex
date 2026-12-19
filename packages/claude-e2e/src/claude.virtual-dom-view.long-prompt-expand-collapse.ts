import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.long-prompt-expand-collapse'

const longPrompt = Array.from({ length: 10 }, (_, index) => `Line ${index + 1} of the prompt`).join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  await submitPrompt(Command, longPrompt)

  const userMessageText = Locator('.ClaudeUserMessageText')
  const toggle = Locator('.ClaudeUserMessageToggle')
  await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
  await expect(userMessageText).toHaveCSS('webkitLineClamp', '3')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  // The first click shows the whole prompt. The first prompt has the id run-1.
  await clickButton(Command, 'toggleUserMessage:run-1')
  await expect(userMessageText).toHaveCSS('webkitLineClamp', 'none')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(toggle).toHaveText('Show less')

  // The second click clamps it again.
  await clickButton(Command, 'toggleUserMessage:run-1')
  await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
  await expect(userMessageText).toHaveCSS('webkitLineClamp', '3')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toHaveText('Show more')
}
