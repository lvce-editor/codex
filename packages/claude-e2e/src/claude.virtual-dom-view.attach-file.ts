import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.attach-file'

export const test: Test = async ({ Command, expect, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
  })

  const addButton = Locator('.ClaudeAddButton')
  const menu = Locator('.ClaudeAddMenu')
  const menuItems = Locator('.ClaudeAddMenuItem')
  const quickPickItems = Locator('.QuickPickItem')
  const attachment = Locator(
    '.ClaudeComposerAttachments .ClaudeAttachmentLabel',
  )
  const userMessage = Locator('.ClaudeUserMessage')
  const userAttachment = Locator(
    '.ClaudeEntryAttachments .ClaudeAttachmentLabel',
  )
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  await expect(addButton).toBeVisible()
  await expect(menu).toHaveCount(0)

  // The + button opens the add menu.
  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toBeVisible()
  await expect(menuItems).toHaveCount(2)

  // Attach file closes the menu and picks a workspace file.
  await clickButton(Command, 'addMenu:attachFile')
  await expect(menu).toHaveCount(0)
  // The picker opens after the workspace files were read.
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('src/main.ts')
  await expect(attachment).toHaveText('main.ts')
  await expect(attachment).toHaveAttribute('title', 'src/main.ts')

  // The attached file is sent to the CLI as an @ mention.
  await submitPrompt(Command, 'Explain')
  await expect(userMessage).toHaveText('Explain')
  await expect(userAttachment).toHaveText('main.ts')
  await expect(output).toContainText('@src/main.ts')
  await expect(status).toHaveText('Done')
  await expect(attachment).toHaveCount(0)
}
