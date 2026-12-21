import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.voice-button-unavailable'

// Lvce has no dictation provider, so the composer footer must not show a microphone button.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const send = Locator('.ClaudeSendButton')
  const mic = Locator('.ClaudeComposerFooter .ClaudeMicButton')
  await expect(send).toBeVisible()
  await expect(mic).toHaveCount(0)
}
