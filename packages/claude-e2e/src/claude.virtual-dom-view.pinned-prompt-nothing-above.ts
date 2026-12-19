import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, scrollTranscript, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.pinned-prompt-nothing-above'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A chat that is taller than the view.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
  })
  await submitPrompt(Command, 'Write a long answer')

  const transcript = Locator('.ClaudeTranscript')
  const userMessage = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  await expect(outputs).toContainText('Paragraph 60 of the long answer.')

  // The user scrolls into the middle of the answer, so that the prompt is
  // pinned to the top of the transcript.
  await scrollTranscript(Command, 400)
  await expect(transcript).toHaveJSProperty('scrollTop', 400)
  await expect(userMessage).toHaveCSS('position', 'sticky')
  await expect(userMessage).toHaveCSS('top', '0px')

  // The prompt sticks to the top edge of the scroll area: no space is left
  // above it where the output that scrolled past it would show.
  await expect(transcript).toHaveCSS('paddingTop', '0px')
  await expect(transcript).toHaveCSS('marginTop', '4px')
}
