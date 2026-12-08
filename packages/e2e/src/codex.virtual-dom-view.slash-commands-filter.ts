import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-commands-filter'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  const items = Locator('.CodexSlashItem')
  const labels = Locator('.CodexSlashLabel')
  const menu = Locator('.CodexSlashMenu')

  await setPrompt(Command, '/re')
  await expect(items).toHaveCount(2)
  const firstLabel = labels.nth(0)
  const secondLabel = labels.nth(1)
  await expect(firstLabel).toHaveText('Code review')
  await expect(secondLabel).toHaveText('Reasoning')

  await setPrompt(Command, '/sta')
  await expect(items).toHaveCount(1)
  await expect(labels).toHaveText('Status')

  await setPrompt(Command, '/unknown')
  await expect(menu).toHaveCount(0)

  await setPrompt(Command, '/status please')
  await expect(menu).toHaveCount(0)
}
