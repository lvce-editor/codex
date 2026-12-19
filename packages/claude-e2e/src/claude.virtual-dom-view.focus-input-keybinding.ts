import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-input-keybinding'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const editorInput = Locator('.EditorInput textarea')
  await setPrompt(Command, '')

  // Like the Claude Code VS Code extension, Ctrl+Escape in the editor
  // focuses the prompt.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await KeyBoard.press('Control+Escape')
  await expect(input).toBeFocused()

  // Alt+K in the editor adds an @ mention of its file to the prompt.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await KeyBoard.press('Alt+K')
  await expect(input).toHaveValue('@math.js ')
  await expect(input).toBeFocused()
  await Main.closeAllEditors()
}
