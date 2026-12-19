import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.insert-mention-selection'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n\nexport const sub = (a, b) => a - b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const editorInput = Locator('.EditorInput textarea')
  await setPrompt(Command, '')

  // With a selection, the mention has its lines, like the Claude Code VS Code
  // extension.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await Editor.setSelections(new Uint32Array([0, 7, 2, 12]))
  await Command.executeExtensionCommand('claude.insertMention')
  await expect(input).toHaveValue('@math.js#L1-3 ')

  // A selection within one line mentions that line. The prompt keeps the
  // focus, and its text still changes.
  await Editor.setSelections(new Uint32Array([2, 0, 2, 6]))
  await Editor.shouldHaveSelections(new Uint32Array([2, 0, 2, 6]))
  await Command.executeExtensionCommand('claude.insertMention')
  await expect(input).toHaveValue('@math.js#L1-3 @math.js#L3 ')
  await expect(input).toBeFocused()
  await Main.closeAllEditors()
}
