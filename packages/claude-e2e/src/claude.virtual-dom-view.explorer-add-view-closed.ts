import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.explorer-add-view-closed'

export const test: Test = async ({ Command, ContextMenu, expect, Explorer, FileSystem, Locator, Main, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const chipLabel = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')

  // The Claude view is in the secondary side bar, next to the Explorer. Closing
  // the secondary side bar closes the view.
  await SideBar.open('Explorer')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.hideSecondarySideBar')
  await expect(input).toHaveCount(0)

  // Add to Claude opens the Claude view with the file attached, and focuses
  // the prompt.
  await Explorer.openContextMenu(0)
  await ContextMenu.selectItem('Add to Claude')
  await expect(input).toBeVisible()
  await expect(chipLabel).toHaveText('math.js')
  await expect(input).toBeFocused()
}
