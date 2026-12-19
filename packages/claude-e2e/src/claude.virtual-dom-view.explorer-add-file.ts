import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.explorer-add-file'

export const test: Test = async ({ Command, ContextMenu, expect, Explorer, FileSystem, Locator, Main, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)
  await SideBar.open('Explorer')

  const chip = Locator('.ClaudeComposerAttachments .ClaudeAttachment')
  const chipLabel = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')
  const output = Locator('.ClaudeAssistantText')

  // Like Add to Claude in the Claude Code VS Code extension, the entry of the
  // Explorer context menu attaches the file to the prompt.
  await Explorer.openContextMenu(1)
  await ContextMenu.selectItem('Add to Claude')
  await expect(chip).toHaveCount(1)
  await expect(chipLabel).toHaveText('math.js')
  await expect(chipLabel).toHaveAttribute('title', 'math.js')

  // The file is sent as an @ mention.
  await submitPrompt(Command, 'Explain')
  // The reply repeats the prompt; its paragraphs have no separator in the text.
  await expect(output).toHaveText('Mock Claude received: Explain@math.js')
  await expect(chip).toHaveCount(0)
}
