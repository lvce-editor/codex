import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { answerAfterRender, answerAfterRenderText, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-bubble-width'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The answer arrives after the prompt has been rendered, see answerAfterRender.
  await useMockDataAndShowClaude(Command, answerAfterRender)

  await submitPrompt(Command, 'Fix the bug in main.ts')

  const userMessage = Locator('.ClaudeUserMessage')
  const userMessageRow = Locator('.ClaudeUserMessageRow')
  const userMessageText = Locator('.ClaudeUserMessageText')
  await expect(userMessage).toHaveText('Fix the bug in main.ts')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText(answerAfterRenderText)
  // The prompt is a bubble on the right of the transcript, with the bubble
  // radius and padding of the Claude Code VS Code extension.
  // The row puts the bubble on the right, with the message actions button left of it.
  await expect(userMessageRow).toHaveCSS('justify-content', 'flex-end')
  await expect(userMessage).toHaveCSS('border-radius', '12px')
  await expect(userMessage).toHaveCSS('padding-top', '7px')
  await expect(userMessage).toHaveCSS('padding-left', '11px')
  // The text of the bubble has no padding of its own on the left, so the
  // bubble padding is the only inset.
  await expect(userMessageText).toHaveCSS('padding-left', '0px')
  // A short prompt is not clamped.
  await expect(userMessageText).toHaveCSS('webkitLineClamp', 'none')
  // The time is in the response footer under the answer, not under the prompt.
  const promptTimes = Locator('.ClaudeMessageTimePrompt')
  await expect(promptTimes).toHaveCount(0)
}
