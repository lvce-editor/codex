import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.insert-mention-no-editor'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const error = Locator('.ClaudeErrorMessage')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await setPrompt(Command, 'Explain')

  // Without an open editor, the command inserts nothing and shows no error.
  await Command.executeExtensionCommand('claude.insertMention')
  await expect(input).toHaveValue('Explain')
  await expect(error).toHaveCount(0)

  // An editor that shows no workspace file is not mentioned either.
  await Main.openUri('untitled:///1')
  // The tab of untitled:///1 is titled with its number.
  await expect(selectedTabTitle).toHaveText('1')
  await Command.executeExtensionCommand('claude.insertMention')
  await expect(input).toHaveValue('Explain')
  await expect(error).toHaveCount(0)
  await Main.closeAllEditors()
}
