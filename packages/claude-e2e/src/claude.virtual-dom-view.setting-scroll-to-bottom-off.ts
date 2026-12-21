import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, scrollTranscript, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.setting-scroll-to-bottom-off'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  await Settings.update({ 'claude.scrollToBottomOnSend': false })
  try {
    // A chat that is taller than the view.
    await useMockDataAndShowClaude(Command, {
      chunks: longAnswerChunks(60),
    })
    await submitPrompt(Command, 'Write a long answer')

    const transcript = Locator('.ClaudeTranscript')
    const userMessages = Locator('.ClaudeUserMessage')
    const outputs = Locator('.ClaudeAssistantText')
    const jump = Locator('.ClaudeJumpToLatestVisible')
    const statuses = Locator('.ClaudeRunStatus')
    const firstStatus = statuses.nth(0)
    const secondStatus = statuses.nth(1)
    const secondUserMessage = userMessages.nth(1)
    const secondOutput = outputs.nth(1)
    await expect(outputs).toContainText('Paragraph 60 of the long answer.')
    await expect(firstStatus).toHaveText('')

    // The user scrolls up to read the start of the answer.
    await scrollTranscript(Command, 0)
    await expect(jump).toBeVisible()
    await expect(transcript).toHaveJSProperty('scrollTop', 0)

    // claude.scrollToBottomOnSend off: the new turn and its answer arrive
    // below, and the transcript stays where the user scrolled to. The view
    // scrolls in the same update that shows the output.
    await submitPrompt(Command, 'Summarize it')
    await expect(secondUserMessage).toHaveText('Summarize it')
    await expect(secondOutput).toContainText('Paragraph 60 of the long answer.')
    await expect(secondStatus).toHaveText('')
    await expect(transcript).toHaveJSProperty('scrollTop', 0)
    await expect(jump).toBeVisible()
  } finally {
    await Settings.update({ 'claude.scrollToBottomOnSend': true })
  }
}
