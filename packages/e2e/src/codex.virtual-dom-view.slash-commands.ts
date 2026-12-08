import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-commands'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  await setPrompt(Command, '/')

  const menu = Locator('.CodexSlashMenu')
  const items = Locator('.CodexSlashItem')
  const selected = Locator('.CodexSlashItemSelected .CodexSlashLabel')
  const status = Locator('button[name="slash:status"] .CodexSlashDescription')
  const model = Locator('button[name="slash:model"] .CodexSlashDescription')
  const chevrons = Locator('.CodexSlashChevron')
  const workLocally = Locator('.CodexWorkLocally')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(11)
  await expect(selected).toHaveText('Code review')
  await expect(status).toHaveText('Show rate limits and current settings')
  await expect(model).toHaveText('Mock Codex Medium')
  await expect(chevrons).toHaveCount(2)
  await expect(workLocally).toHaveCount(0)
}
