import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-instructions'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // A folder on disk, which the extension and the editor both read.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  const editorText = Locator('.EditorRow')

  // Instructions creates the missing CLAUDE.md of the workspace and opens it.
  await focusPrompt(Command)
  await setPrompt(Command, '/instr')
  await expect(selected).toHaveText('Instructions')
  await KeyBoard.press('Enter')
  await expect(selectedTabTitle).toHaveText('CLAUDE.md')
  await FileSystem.shouldHaveFile(`${tmpDir}/CLAUDE.md`, '')
  await Main.closeAllEditors()

  // An existing CLAUDE.md is opened without changes, also by /memory.
  await FileSystem.writeFile(`${tmpDir}/CLAUDE.md`, '# Rules')
  await focusPrompt(Command)
  await setPrompt(Command, '/memory')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await Command.executeExtensionCommand('claude.submit')
  await expect(selectedTabTitle).toHaveText('CLAUDE.md')
  await expect(editorText).toHaveText('# Rules')
  await FileSystem.shouldHaveFile(`${tmpDir}/CLAUDE.md`, '# Rules')
  await Main.closeAllEditors()
}
