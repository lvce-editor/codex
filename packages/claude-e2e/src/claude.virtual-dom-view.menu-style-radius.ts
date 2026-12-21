import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusPrompt,
  mockOutputStyles,
  searchableSessions,
  setPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.menu-style-radius'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
    outputStyle: 'default',
    outputStyles: mockOutputStyles,
    sessions: searchableSessions,
  })
  const menu = Locator('.ClaudeMenu')
  const item = Locator('.ClaudeMenu .ClaudeMenuItem').nth(0)
  const selectedSlashLabel = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const shadow = 'rgba(0, 0, 0, 0.16) 0px 2px 8px 0px, rgba(0, 0, 0, 0.36) 0px 8px 24px 0px'

  // Like the Claude Code VS Code extension, every popup shares one style: 8px
  // corners, a two-layer shadow and no inner padding, with rows that have 4px
  // corners, a 13px font and a padding of 4px 7px.
  const expectMenuStyle = async (): Promise<void> => {
    await expect(menu).toBeVisible()
    await expect(menu).toHaveCSS('border-top-left-radius', '8px')
    await expect(menu).toHaveCSS('border-bottom-right-radius', '8px')
    await expect(menu).toHaveCSS('box-shadow', shadow)
    await expect(menu).toHaveCSS('padding-left', '0px')
    await expect(menu).toHaveCSS('padding-top', '0px')
    await expect(item).toHaveCSS('border-top-left-radius', '4px')
    await expect(item).toHaveCSS('border-bottom-right-radius', '4px')
    await expect(item).toHaveCSS('font-size', '13px')
    await expect(item).toHaveCSS('padding-left', '7px')
    await expect(item).toHaveCSS('padding-top', '4px')
    await expect(item).toHaveCSS('margin-left', '4px')
  }

  // The Mode menu.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toHaveClass('ClaudePermissionMenu')
  await expectMenuStyle()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // The Model menu.
  await clickButton(Command, 'toggleModelMenu')
  await expect(menu).toHaveClass('ClaudeModelMenu')
  await expectMenuStyle()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // The menu of the + button.
  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toHaveClass('ClaudeAddMenu')
  await expectMenuStyle()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // The / menu and the @ picker.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toHaveClass('ClaudeSlashMenu')
  await expectMenuStyle()
  await setPrompt(Command, '@')
  await expect(menu).toHaveClass('ClaudeMentionMenu')
  await expectMenuStyle()
  await setPrompt(Command, '')
  await expect(menu).toHaveCount(0)

  // The Output style menu, opened from the / menu.
  await setPrompt(Command, '/output-style')
  await expect(selectedSlashLabel).toHaveText('Output style')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveClass('ClaudeOutputStyleMenu')
  await expectMenuStyle()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // The session history.
  await clickButton(Command, 'toggleHistory')
  await expect(menu).toHaveClass('ClaudeHistory')
  await expectMenuStyle()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
}
