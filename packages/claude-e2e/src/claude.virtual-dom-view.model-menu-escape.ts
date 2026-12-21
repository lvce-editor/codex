import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeModelMenu')

  await clickButton(Command, 'toggleModelMenu')
  await expect(menu).toBeVisible()
  await expect(menu).toBeFocused()

  // Escape closes the Model menu and moves the focus to the prompt, like in
  // the Claude Code VS Code extension.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toBeFocused()
}
