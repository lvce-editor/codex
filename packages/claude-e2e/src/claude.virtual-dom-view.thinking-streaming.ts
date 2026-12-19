import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { messageStartEvent, submitPrompt, thinkingStartEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-streaming'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The thinking streams and the CLI keeps running, so the row has no end yet.
  await useMockDataAndShowClaude(Command, {
    events: [messageStartEvent(), ...thinkingStartEvents('Still weighing the options.')],
    hang: true,
  })

  await submitPrompt(Command, 'Which option?')

  const thinking = Locator('.ClaudeThinking')
  const label = Locator('.ClaudeThinkingLabel')
  const status = Locator('.ClaudeRunStatus')
  await expect(thinking).toHaveClass('ClaudeThinkingStreaming')
  await expect(label).toHaveText('Thinking…')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
