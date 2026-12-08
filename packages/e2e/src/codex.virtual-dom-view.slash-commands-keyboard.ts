import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  focusComposer,
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-commands-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  await focusComposer(Command)
  await setPrompt(Command, '/')

  const selected = Locator('.CodexSlashItemSelected .CodexSlashLabel')
  const menu = Locator('.CodexSlashMenu')
  await expect(selected).toHaveText('Code review')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Feedback')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Goal')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Feedback')
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Status')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
}
