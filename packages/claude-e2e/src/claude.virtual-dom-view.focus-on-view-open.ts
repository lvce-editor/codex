import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-on-view-open'

const viewId = 'claude.views.chat'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  // Without mock data, an opening view always focuses its prompt.
  await useMockDataAndShowClaude(Command, { focusOnOpen: true })
  const input = Locator('.ClaudeInput')
  const editorInput = Locator('.EditorInput textarea')

  // The Explorer replaces the Claude view in the side bar, and an editor has
  // the focus.
  await SideBar.open('Explorer')
  await expect(input).toHaveCount(0)
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()

  // Like the Claude Code VS Code extension, opening the view from its
  // activity bar button focuses its prompt.
  await Command.execute('Layout.toggleSideBarView', viewId)
  await expect(input).toBeVisible()
  await expect(input).toBeFocused()

  // So does opening it with Claude Code: Show.
  await SideBar.open('Explorer')
  await expect(input).toHaveCount(0)
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await useMockDataAndShowClaude(Command, { focusOnOpen: true })
  await expect(input).toBeVisible()
  await expect(input).toBeFocused()
  await Main.closeAllEditors()
}
