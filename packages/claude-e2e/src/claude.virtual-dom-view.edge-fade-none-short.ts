import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.edge-fade-none-short'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A short chat fits into the transcript, so no edge has more content.
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents('A short answer.'), successResult('A short answer.')],
  })
  await submitPrompt(Command, 'Say hello')

  const output = Locator('.ClaudeAssistantText')
  const transcript = Locator('.ClaudeTranscript')
  const moreAbove = Locator('.ClaudeTranscriptMoreAbove')
  const moreBelow = Locator('.ClaudeTranscriptMoreBelow')
  await expect(output).toContainText('A short answer.')
  await expect(transcript).toHaveCount(1)
  await expect(moreAbove).toHaveCount(0)
  await expect(moreBelow).toHaveCount(0)
  await expect(transcript).toHaveCSS('mask-image', 'none')
}
