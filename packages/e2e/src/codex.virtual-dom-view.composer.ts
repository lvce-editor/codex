import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowCodex } from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.composer'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])

  const workLocally = Locator('.CodexWorkLocally')
  const prompt = Locator('.CodexComposerCard textarea[name="prompt"]')
  const add = Locator('.CodexComposerAdd')
  const access = Locator('.CodexAccessLabel')
  const model = Locator('.CodexModelLabel')
  const send = Locator('.CodexSendButton')
  await expect(workLocally).toHaveText('Work locally')
  await expect(prompt).toBeVisible()
  await expect(prompt).toHaveAttribute('placeholder', 'Do anything')
  await expect(add).toBeVisible()
  await expect(access).toHaveText('Full access')
  await expect(model).toHaveText('Mock Codex Medium')
  await expect(send).toBeVisible()
}
