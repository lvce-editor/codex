import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { answerAfterRender, answerAfterRenderText, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.long-prompt-single-long-line'

// One line of 2000 characters without spaces is the worst case for wrapping.
const longLine = '0123456789'.repeat(200)

export const test: Test = async ({ Command, expect, Locator }) => {
  // The answer arrives after the prompt has been rendered, see answerAfterRender.
  await useMockDataAndShowClaude(Command, answerAfterRender)

  await submitPrompt(Command, longLine)

  const userMessageText = Locator('.ClaudeUserMessageText')
  const toggle = Locator('.ClaudeUserMessageToggle')
  const output = Locator('.ClaudeAssistantText')
  await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
  // The line wraps inside the message, so it has no horizontal scrollbar.
  await expect(userMessageText).toHaveCSS('overflowWrap', 'anywhere')
  await expect(userMessageText).toHaveCSS('overflowX', 'hidden')
  await expect(toggle).toHaveCount(1)
  // The prompt has hidden lines, so its toggle is shown.
  await expect(toggle).toHaveCSS('visibility', 'visible')
  await expect(output).toHaveText(answerAfterRenderText)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
}
