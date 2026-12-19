import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-active-file-chip'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const composerAttachments = Locator('.ClaudeComposerAttachments')
  const userAttachment = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')
  const output = Locator('.ClaudeAssistantText')
  await expect(chip).toHaveCount(0)

  // Opening a file shows its chip in the composer, like the Claude Code VS
  // Code extension.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(chipLabel).toHaveText('math.js')
  await expect(chipLabel).toHaveAttribute('title', 'math.js')
  await expect(composerAttachments).toHaveCount(0)

  // The file is sent with the prompt as an @ mention.
  await submitPrompt(Command, 'Explain')
  // The reply repeats the prompt; its paragraphs have no separator in the text.
  await expect(output).toHaveText('Mock Claude received: Explain@math.js')
  await expect(userAttachment).toHaveText('math.js')

  // The chip stays for the next prompt.
  await expect(chipLabel).toHaveText('math.js')
  await Main.closeAllEditors()
  await expect(chip).toHaveCount(0)
}
