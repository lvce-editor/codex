import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions-rewind-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    rewindError: 'No file checkpoint found for this message.',
    sessionId: 'session-42',
  })
  const userMessages = Locator('.ClaudeUserMessage')
  const status = Locator('.ClaudeRunStatus')
  const error = Locator('.ClaudeComposer .ClaudeErrorMessage')
  const info = Locator('.ClaudeInfoMessage')

  await submitPrompt(Command, 'First question')
  await expect(status).toHaveText('Done')

  // A failed rewind does not fork the chat either.
  await clickButton(Command, 'messageActions:run-1')
  await clickButton(Command, 'messageAction:forkAndRewind:run-1')
  await expect(error).toHaveText(
    'Failed to rewind: No file checkpoint found for this message.',
  )
  await expect(info).toHaveCount(0)
  await expect(userMessages).toHaveText('First question')
}
