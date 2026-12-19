import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-enabled-attachment-only'

// Like the Claude Code VS Code extension, an attachment without text does not
// enable Send.
export const test: Test = async ({ Command, expect, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['src/main.ts'],
  })

  const send = Locator('.ClaudeSendButton')
  const attachment = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')
  const entries = Locator('.ClaudeEntry')

  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:attachFile')
  await QuickPick.selectItem('src/main.ts')
  await expect(attachment).toHaveText('main.ts')

  await expect(send).toHaveJSProperty('disabled', true)
  await expect(entries).toHaveCount(0)
}
