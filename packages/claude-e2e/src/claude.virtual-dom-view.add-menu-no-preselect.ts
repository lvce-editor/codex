import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.add-menu-no-preselect'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const menu = Locator('.ClaudeAddMenu')
  const items = Locator('.ClaudeAddMenuItem')
  const selected = Locator('.ClaudeAddMenuItemSelected')
  const selectedLabel = Locator('.ClaudeAddMenuItemSelected .ClaudeAddMenuItemLabel')

  // Like in the Claude Code VS Code extension, a click opens the menu without
  // a highlighted item.
  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toBeVisible()
  await expect(menu).toBeFocused()
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveCount(0)

  // ArrowDown highlights the first item, and the next ArrowDown the second.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveCount(1)
  await expect(selectedLabel).toHaveText('Attach file')
  await expect(menu).toHaveAttribute('aria-activedescendant', 'ClaudeAddMenuItem-attachFile')
  await KeyBoard.press('ArrowDown')
  await expect(selectedLabel).toHaveText('Mention file')

  // Opening the menu again starts without a highlighted item again, and
  // ArrowUp highlights the last item.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveCount(0)
  await KeyBoard.press('ArrowUp')
  await expect(selectedLabel).toHaveText('Mention file')

  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
}
