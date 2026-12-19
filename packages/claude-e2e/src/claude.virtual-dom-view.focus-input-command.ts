import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-input-command'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const editorInput = Locator('.EditorInput textarea')

  // Opening a file moves the focus to its editor.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()

  // Like Ctrl+Escape in the Claude Code VS Code extension, the command
  // focuses the prompt from the editor.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await Main.closeAllEditors()
}
