import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-disabled-empty'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const prompt = Locator('textarea[name="prompt"]')
  const send = Locator('.ClaudeSendButton')
  await expect(prompt).toHaveValue('')
  await expect(send).toHaveJSProperty('disabled', true)
}
