import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-selection-sent'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.writeFile(`${tmpDir}/src/math.js`, 'export const add = (a, b) => a + b\n\nexport const sub = (a, b) => a - b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const editorInput = Locator('.EditorInput textarea')
  const output = Locator('.ClaudeAssistantText')
  const userAttachment = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')

  await Main.openUri(`${tmpDir}/src/math.js`)
  await expect(editorInput).toBeFocused()
  // A selection that ends at the start of a line does not include that line.
  await Editor.setSelections(new Uint32Array([0, 7, 2, 0]))
  await expect(chipLabel).toHaveText('2 lines selected')

  // The file is sent with the range of the selected lines.
  await submitPrompt(Command, 'Explain')
  // The reply repeats the prompt; its paragraphs have no separator in the text.
  await expect(output).toHaveText('Mock Claude received: Explain@src/math.js#L1-2')
  await expect(userAttachment).toHaveAttribute('title', 'src/math.js#L1-2')

  // The selection stays for the next prompt.
  await expect(chipLabel).toHaveText('2 lines selected')
  await Main.closeAllEditors()
}
