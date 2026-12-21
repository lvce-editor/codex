import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.output-style-edge-cases'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  const menu = Locator('.ClaudeOutputStyleMenu')
  const checked = Locator('.ClaudeOutputStyleItemChecked .ClaudeOutputStyleItemLabel')
  const onlyItem = Locator('#ClaudeOutputStyleItem-0 .ClaudeOutputStyleItemLabel')
  const customItem = Locator('#ClaudeOutputStyleItem-2 .ClaudeOutputStyleItemLabel')

  // Without a list from the CLI, the menu offers only the default style.
  await useMockDataAndShowClaude(Command)
  await focusPrompt(Command)
  await setPrompt(Command, '/output-style')
  await KeyBoard.press('Enter')
  await expect(menu).toBeVisible()
  await expect(onlyItem).toHaveText('Default')
  await expect(checked).toHaveText('Default')

  // A click outside of the menu closes it.
  await clickButton(Command, 'closeMenus')
  await expect(menu).toHaveCount(0)

  // A custom style that the CLI reports is listed as well, the style of the CLI
  // is checked, and Escape closes the menu.
  await useMockDataAndShowClaude(Command, { outputStyle: 'Learning', outputStyles: ['default', 'Learning', 'My style'] })
  await focusPrompt(Command)
  await setPrompt(Command, '/output-style')
  await KeyBoard.press('Enter')
  await expect(menu).toBeVisible()
  await expect(customItem).toHaveText('My style')
  await expect(checked).toHaveText('Learning')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
}
