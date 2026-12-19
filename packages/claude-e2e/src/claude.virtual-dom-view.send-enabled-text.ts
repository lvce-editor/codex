import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-enabled-text'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const send = Locator('.ClaudeSendButton')
  await setPrompt(Command, 'a')
  await expect(send).toHaveJSProperty('disabled', false)

  // Deleting the text disables Send again.
  await setPrompt(Command, '')
  await expect(send).toHaveJSProperty('disabled', true)
}
