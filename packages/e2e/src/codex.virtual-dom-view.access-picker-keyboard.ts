import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowCodex } from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.access-picker-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowCodex(Command, [], {
    config: {
      approval_policy: 'never',
      model: 'mock-codex',
      model_reasoning_effort: null,
      sandbox_mode: 'danger-full-access',
    },
  })

  const button = Locator('.CodexAccessLabel')
  const menu = Locator('.CodexAccessMenu')
  const selected = Locator('.CodexAccessItemSelected .CodexAccessItemLabel')
  await expect(button).toHaveText('Full access')

  await clickButton(Command, 'toggleAccessMenu')
  await expect(menu).toBeVisible()
  // The current mode is highlighted when the picker opens and the menu keeps
  // the focus while the arrow keys move the highlight.
  await expect(selected).toHaveText('Full access')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Ask for approval')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Approve for me')
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Full access')
  // The menu takes the focus a few frames after it renders, while the arrow
  // keys already move the highlight. KeyBoard.press sends the key to the
  // focused element, and Enter on the still focused toggle button does not
  // reach the menu keybindings, so wait for the focus before closing.
  await expect(menu).toBeFocused()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Full access')

  await clickButton(Command, 'toggleAccessMenu')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('Full access')
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Approve for me')
  await expect(menu).toBeFocused()
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Approve for me')
}
