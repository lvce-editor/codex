import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.export-then-send-no-attachment'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  // A folder on disk, which the extension and the editor both read.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const dialog = Locator('.ClaudeExportDialog')
  const info = Locator('.ClaudeInfoMessage')
  const output = Locator('.ClaudeAssistantText')
  const secondOutput = output.nth(1)
  const status = Locator('.ClaudeRunStatus')
  const tabs = Locator('.MainTabs')
  const chip = Locator('.ClaudeActiveFile')
  const composerAttachments = Locator('.ClaudeComposerAttachments .ClaudeAttachment')
  const userAttachments = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')

  await submitPrompt(Command, 'First chat')
  await expect(output).toHaveText('Mock Claude received: First chat')
  await expect(status).toHaveText('')

  // Save to file writes the chat into the workspace, but does not open it.
  await focusPrompt(Command)
  await setPrompt(Command, '/export')
  await clickButton(Command, 'slash:exportSession')
  await expect(dialog).toBeVisible()
  await clickButton(Command, 'saveExport')
  await expect(dialog).toHaveCount(0)
  await expect(info).toContainText('Saved the session to claude-session-')
  await expect(tabs).toHaveCount(0)
  await expect(chip).toHaveCount(0)
  await expect(composerAttachments).toHaveCount(0)

  // The next prompt is sent without the exported file: the reply repeats the
  // prompt, which has no @ mention of it.
  await submitPrompt(Command, 'Next')
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Next')
  await expect(userAttachments).toHaveCount(0)
  await expect(chip).toHaveCount(0)
}
