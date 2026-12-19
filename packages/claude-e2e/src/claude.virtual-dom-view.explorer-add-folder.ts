import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.explorer-add-folder'

export const test: Test = async ({ Command, ContextMenu, expect, Explorer, FileSystem, Locator, Main, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.setFiles([
    { content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` },
    { content: 'export const id = (x) => x\n', uri: `${tmpDir}/src/util.js` },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)
  await SideBar.open('Explorer')

  const chip = Locator('.ClaudeComposerAttachments .ClaudeAttachment')
  const chipLabel = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')
  const output = Locator('.ClaudeAssistantText')

  // Folders come first in the Explorer.
  await Explorer.openContextMenu(0)
  await ContextMenu.selectItem('Add to Claude')
  await expect(chip).toHaveCount(1)
  await expect(chip).toHaveClass('ClaudeAttachmentFolder')
  await expect(chipLabel).toHaveText('src')
  await expect(chipLabel).toHaveAttribute('title', 'src/')

  // The Claude CLI reads an @ mention of a folder as its listing.
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain@src/')
}
