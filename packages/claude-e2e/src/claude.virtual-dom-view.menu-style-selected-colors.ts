import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.menu-style-selected-colors'

export const test: Test = async ({ ColorTheme, Command, expect, KeyBoard, Locator }) => {
  // An earlier test on the same page can leave another color theme active.
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command)
  const selected = Locator('.ClaudeMenuItemSelected')
  const secondModel = Locator('#ClaudeModelItem-model-opus')
  const secondSlashItem = Locator('#ClaudeSlashItem-mentionFile')
  // The list active selection colors and the focus border of the Slime theme.
  const listActiveSelectionBackground = 'rgb(81, 95, 89)'
  const listActiveSelectionForeground = 'rgb(255, 255, 255)'
  const focusBorder = 'rgb(61, 82, 82)'
  const transparent = 'rgba(0, 0, 0, 0)'

  // The rows fade their background when the selection moves, and the test
  // framework rechecks an expectation only when the DOM changes, so the colors
  // are checked on menus that just opened.
  const expectSelectedColors = async (): Promise<void> => {
    await expect(selected).toHaveCount(1)
    await expect(selected).toHaveCSS('background-color', listActiveSelectionBackground)
    await expect(selected).toHaveCSS('color', listActiveSelectionForeground)
    // The selected row also has a focus ring, like in VS Code.
    await expect(selected).toHaveCSS('outline-style', 'solid')
    await expect(selected).toHaveCSS('outline-color', focusBorder)
  }

  // The Model menu highlights the chosen model; the other rows keep the
  // background of the menu, without a focus ring.
  await clickButton(Command, 'toggleModelMenu')
  await expect(selected).toHaveAttribute('id', 'ClaudeModelItem-model-default')
  await expectSelectedColors()
  await expect(secondModel).toHaveCSS('background-color', transparent)
  await expect(secondModel).toHaveCSS('outline-style', 'none')
  await expect(secondModel).toHaveCSS('color', 'rgb(156, 162, 160)')

  // The arrow keys move the selection to the next row.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveAttribute('id', 'ClaudeModelItem-model-opus')
  await expect(selected).toHaveCount(1)
  await KeyBoard.press('Escape')
  await expect(selected).toHaveCount(0)

  // The Mode menu uses the same colors.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(selected).toHaveClass('ClaudePermissionItem')
  await expectSelectedColors()
  await KeyBoard.press('Escape')
  await expect(selected).toHaveCount(0)

  // So does the / menu.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(selected).toHaveClass('ClaudeSlashItem')
  await expect(selected).toHaveAttribute('id', 'ClaudeSlashItem-attachFile')
  await expectSelectedColors()
  await expect(secondSlashItem).toHaveCSS('background-color', transparent)
  await setPrompt(Command, '')
  await expect(selected).toHaveCount(0)
}
