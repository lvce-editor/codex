import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  setPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-file'

export const test: Test = async ({ Command, expect, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['README.md', 'docs/My Notes.md'],
  })
  const prompt = Locator('textarea[name="prompt"]')
  const quickPickItems = Locator('.QuickPickItem')
  const attachments = Locator('.ClaudeComposerAttachments')

  await setPrompt(Command, 'Summarize')
  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:mentionFile')
  // The picker opens after the workspace files were read.
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('docs/My Notes.md')

  // Mention file adds an @ mention to the prompt instead of an attachment.
  await expect(prompt).toHaveValue('Summarize @"docs/My Notes.md" ')
  await expect(attachments).toHaveCount(0)
}
