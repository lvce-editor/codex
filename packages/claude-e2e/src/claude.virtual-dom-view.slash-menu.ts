import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-menu'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const permissionMenu = Locator('.ClaudePermissionMenu')
  const quickPickItems = Locator('.QuickPickItem')
  const attachment = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')
  await expect(menu).toHaveCount(0)

  // A slash at the start of the prompt opens the menu, and the prompt keeps the focus.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(16)
  await expect(selected).toHaveText('Attach file…')

  // Arrow keys move the highlight and wrap around.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mention file from this project…')
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Report a problem')

  // Escape closes the menu and keeps the prompt.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('/')

  // Typing again filters the commands and reopens the menu.
  await setPrompt(Command, '/mod')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(3)
  await expect(selected).toHaveText('Switch model')
  await setPrompt(Command, '/modes')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Modes')

  // Enter runs the highlighted command, which clears the prompt and opens the Modes menu.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(permissionMenu).toBeVisible()
  await clickButton(Command, 'togglePermissionMenu')
  await expect(permissionMenu).toHaveCount(0)

  // Clicking a command runs it, here Attach file.
  await setPrompt(Command, '/att')
  await expect(menu).toBeVisible()
  await clickButton(Command, 'slash:attachFile')
  await expect(menu).toHaveCount(0)
  // The picker opens after the workspace files were read.
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('src/main.ts')
  await expect(attachment).toHaveText('main.ts')

  // A slash command without matching commands does not open the menu.
  await setPrompt(Command, 'Explain /tmp')
  await expect(menu).toHaveCount(0)
}
