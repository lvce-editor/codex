import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.api-error-copy'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    events: apiErrorEvents('overloaded', 'API Error: 529 Overloaded. The API is temporarily overloaded; please try again.'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const copy = Locator('.ClaudeEntryError-overloaded .ClaudeErrorCopyButton')
  await expect(copy).toHaveAttribute('title', 'Copy error')

  await clickButton(Command, 'copyError:run-1')

  // The message of the CLI is copied.
  await ClipBoard.shouldHaveText('API Error: 529 Overloaded. The API is temporarily overloaded; please try again.')
}
