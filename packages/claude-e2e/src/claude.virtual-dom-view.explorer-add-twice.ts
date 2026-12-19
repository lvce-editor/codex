import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.explorer-add-twice'

export const test: Test = async ({ Command, ContextMenu, expect, Explorer, FileSystem, Locator, Main, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.setFiles([
    { content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` },
    { content: '# Math\n', uri: `${tmpDir}/README.md` },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const chipLabel = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')

  // The Explorer lists math.js before README.md.
  await SideBar.open('Explorer')
  await Explorer.openContextMenu(0)
  await ContextMenu.selectItem('Add to Claude')
  await expect(chipLabel).toHaveText('math.js')

  // Adding the same file again keeps one chip.
  await SideBar.open('Explorer')
  await Explorer.openContextMenu(0)
  await ContextMenu.selectItem('Add to Claude')
  await expect(chipLabel).toHaveCount(1)
  await expect(chipLabel).toHaveText('math.js')

  // Another file gets its own chip.
  await SideBar.open('Explorer')
  await Explorer.openContextMenu(1)
  await ContextMenu.selectItem('Add to Claude')
  const secondChipLabel = chipLabel.nth(1)
  await expect(chipLabel).toHaveCount(2)
  await expect(secondChipLabel).toHaveText('README.md')
}
