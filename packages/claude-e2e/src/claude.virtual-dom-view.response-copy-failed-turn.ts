import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-copy-failed-turn'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await useMockDataAndShowClaude(Command, {
    chunks: ['Partial **answer**'],
    exitCode: 137,
    stderr: 'Killed',
  })

  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-exitCode')
  const status = entry.locator('.ClaudeRunStatus')
  const output = entry.locator('.ClaudeAssistantText')
  const copyButton = entry.locator('.ClaudeCopyResponseButton')
  await expect(status).toHaveText('Failed')
  await expect(output).toHaveText('Partial answer')
  await expect(copyButton).toHaveCount(1)

  await clickButton(Command, 'copyResponse:run-1')
  // The partial text is copied, without the error of the crash.
  await ClipBoard.shouldHaveText('Partial **answer**')
}
