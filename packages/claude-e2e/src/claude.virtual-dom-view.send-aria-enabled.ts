import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-aria-enabled'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const send = Locator('.ClaudeSendButton')
  await setPrompt(Command, 'hi')
  // Typing text must clear aria-disabled, not only the disabled property.
  await expect(send).toHaveAttribute('aria-disabled', 'false')
  await expect(send).toHaveJSProperty('disabled', false)
}
