import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-aria-whitespace'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const send = Locator('.ClaudeSendButton')
  await setPrompt(Command, '   \n\t  ')
  await expect(send).toHaveAttribute('aria-disabled', 'true')
  await expect(send).toHaveJSProperty('disabled', true)
}
