import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { messageStartEvent, submitPrompt, thinkingStartEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-only-then-stop'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The model thinks without answering, and the CLI keeps running.
  await useMockDataAndShowClaude(Command, {
    events: [messageStartEvent(), ...thinkingStartEvents('Pondering the question.')],
    hang: true,
  })

  await submitPrompt(Command, 'Which option?')

  const status = Locator('.ClaudeRunStatus')
  const thinking = Locator('.ClaudeThinking')
  const label = Locator('.ClaudeThinkingLabel')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(label).toHaveText('Thinking…')

  // Stopping keeps the thinking row, without a duration, and ends the turn.
  await Command.executeExtensionCommand('claude.stop')
  const answer = Locator('.ClaudeAssistantText')
  await expect(status).toHaveText('Stopped')
  await expect(thinking).toHaveCount(1)
  await expect(label).toHaveText('Thought')
  await expect(answer).toHaveCount(0)
}
