import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, longAnswerChunks, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-copy-not-while-streaming'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(3),
    delayMs: 50,
    hang: true,
  })

  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const copyButton = Locator('.ClaudeCopyResponseButton')
  const footer = Locator('.ClaudeResponseFooter')
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  // The turn still runs, so the answer has no copy button yet.
  await expect(copyButton).toHaveCount(0)
  await expect(footer).toHaveCount(0)

  // A click that arrives while the turn runs copies nothing.
  await clickButton(Command, 'copyResponse:run-1')
  await ClipBoard.shouldHaveText('before')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(copyButton).toHaveCount(1)
}
