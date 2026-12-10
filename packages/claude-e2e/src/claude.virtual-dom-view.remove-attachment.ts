import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.remove-attachment'

export const test: Test = async ({ Command, expect, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'src/main.ts'],
  })
  const quickPickItems = Locator('.QuickPickItem')
  const attachment = Locator(
    '.ClaudeComposerAttachments .ClaudeAttachmentLabel',
  )
  const output = Locator('.ClaudeAssistantText')
  const userAttachments = Locator('.ClaudeEntryAttachments')

  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:attachFile')
  // The picker opens after the workspace files were read.
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('README.md')
  await expect(attachment).toHaveText('README.md')

  await clickButton(Command, 'removeAttachment:0')
  await expect(attachment).toHaveCount(0)

  // A removed file is not sent with the prompt.
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain')
  await expect(userAttachments).toHaveCount(0)
}
