import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.long-prompt-clamped'

// Ten lines, so the prompt is longer than the three lines it shows at first.
const longPrompt = Array.from({ length: 10 }, (_, index) => `Line ${index + 1} of the prompt`).join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  await submitPrompt(Command, longPrompt)

  const userMessageText = Locator('.ClaudeUserMessageText')
  const toggle = Locator('.ClaudeUserMessageToggle')
  await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
  // Only the first three lines are visible; the rest is clamped.
  await expect(userMessageText).toHaveCSS('webkitLineClamp', '3')
  await expect(toggle).toHaveCount(1)
  await expect(toggle).toHaveText('Show more')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
}
