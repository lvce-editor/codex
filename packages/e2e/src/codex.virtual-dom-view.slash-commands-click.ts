import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-commands-click'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  const menu = Locator('.CodexSlashMenu')
  const notice = Locator('.CodexComposerNotice')
  const prompt = Locator('textarea[name="prompt"]')

  await clickButton(Command, 'openSlashMenu')
  await expect(menu).toBeVisible()
  await expect(prompt).toHaveValue('/')

  await clickButton(Command, 'slash:sketch')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toHaveValue('')
  await expect(notice).toHaveText('Sketch is not available in Lvce Editor yet.')
}
