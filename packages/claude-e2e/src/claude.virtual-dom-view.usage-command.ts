import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusPrompt,
  setPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-command'

export const test: Test = async ({
  Command,
  expect,
  KeyBoard,
  Locator,
  QuickPick,
}) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const attachment = Locator(
    '.ClaudeComposerAttachments .ClaudeAttachmentLabel',
  )
  const userMessage = Locator('.ClaudeUserMessage')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const quickPickItems = Locator('.QuickPickItem')

  // A file attached before the command stays attached for the next prompt.
  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:attachFile')
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('src/main.ts')
  await expect(attachment).toHaveText('main.ts')

  // Typing /usage offers the Usage command.
  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Usage')

  // Enter runs the /usage command of the Claude CLI without the attachment.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(userMessage).toHaveText('/usage')
  await expect(output).toHaveText('Mock Claude received: /usage')
  await expect(status).toHaveText('Done')
  await expect(attachment).toHaveText('main.ts')
}
