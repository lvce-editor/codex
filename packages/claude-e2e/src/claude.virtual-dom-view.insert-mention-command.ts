import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.insert-mention-command'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const attachments = Locator('.ClaudeComposerAttachments')
  const editorInput = Locator('.EditorInput textarea')
  await setPrompt(Command, 'Explain')

  // Like Alt+K in the Claude Code VS Code extension, the command adds an @
  // mention of the file of the active editor to the prompt and focuses it.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await Command.executeExtensionCommand('claude.insertMention')
  await expect(input).toHaveValue('Explain @math.js ')
  await expect(input).toBeFocused()
  await expect(attachments).toHaveCount(0)
  await Main.closeAllEditors()
}
