import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { answerAfterRender, answerAfterRenderText, promptLines, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-bubble-long'

// A long prompt with one word that has no spaces, which must wrap inside the bubble.
const unbrokenWord = 'x'.repeat(200)
const longPrompt = `${promptLines(10)}\n${unbrokenWord}`

export const test: Test = async ({ Command, expect, Locator }) => {
  // The answer arrives after the prompt has been rendered, see answerAfterRender.
  await useMockDataAndShowClaude(Command, answerAfterRender)

  await submitPrompt(Command, longPrompt)

  const userMessage = Locator('.ClaudeUserMessage')
  const userMessageRow = Locator('.ClaudeUserMessageRow')
  const userMessageText = Locator('.ClaudeUserMessageText')
  const toggle = Locator('.ClaudeUserMessageToggle')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText(answerAfterRenderText)
  // The bubble stays on the right, also when the prompt is long.
  // The row puts the bubble on the right, with the message actions button left of it.
  await expect(userMessageRow).toHaveCSS('justify-content', 'flex-end')
  await expect(userMessage).toHaveCSS('border-radius', '12px')
  // The long prompt is clamped to three lines inside the bubble, and its text
  // wraps long words at the bubble edge instead of overflowing the transcript.
  await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
  await expect(userMessageText).toHaveCSS('webkitLineClamp', '3')
  await expect(userMessageText).toHaveCSS('overflow-wrap', 'anywhere')
  await expect(toggle).toHaveText('Show more')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
}
