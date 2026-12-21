import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.add-menu-descriptions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const popup = Locator('.ClaudeComposerPopup')
  const menu = Locator('.ClaudeComposerPopup .ClaudeAddMenu')
  const attachLabel = Locator('#ClaudeAddMenuItem-attachFile .ClaudeAddMenuItemLabel')
  const attachDescription = Locator('#ClaudeAddMenuItem-attachFile .ClaudeAddMenuItemDescription')
  const mentionLabel = Locator('#ClaudeAddMenuItem-mentionFile .ClaudeAddMenuItemLabel')
  const mentionDescription = Locator('#ClaudeAddMenuItem-mentionFile .ClaudeAddMenuItemDescription')

  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toBeVisible()
  // Like in the Claude Code VS Code extension, each item says where the file
  // comes from.
  await expect(attachLabel).toHaveText('Attach file')
  await expect(attachDescription).toHaveText('From your computer')
  await expect(attachDescription).toBeVisible()
  await expect(mentionLabel).toHaveText('Mention file')
  await expect(mentionDescription).toHaveText('From this project')
  await expect(mentionDescription).toBeVisible()

  // The menu opens above the composer on the left, and it is only as wide as
  // its items, not as wide as the composer.
  await expect(popup).toHaveCSS('bottom', '83px')
  await expect(menu).toHaveCSS('align-self', 'flex-start')
  await expect(menu).toHaveJSProperty('offsetLeft', 0)

  await clickButton(Command, 'closeMenus')
  await expect(menu).toHaveCount(0)
}
