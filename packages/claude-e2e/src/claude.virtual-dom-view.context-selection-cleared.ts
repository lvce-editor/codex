import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-selection-cleared'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n\nexport const sub = (a, b) => a - b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const selectionChip = Locator('.ClaudeActiveSelection')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const editorInput = Locator('.EditorInput textarea')
  const output = Locator('.ClaudeAssistantText')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await Editor.setSelections(new Uint32Array([2, 0, 2, 6]))
  await expect(chipLabel).toHaveText('1 line selected')

  // Clearing the selection removes the selection chip; the file chip is
  // shown again and only the file is sent.
  await Editor.setSelections(new Uint32Array([2, 3, 2, 3]))
  await expect(selectionChip).toHaveCount(0)
  await expect(chipLabel).toHaveText('math.js')
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain@math.js')

  // A dismissed chip is not sent; newly selected lines show the chip again.
  await clickButton(Command, 'dismissActiveFile')
  await expect(chip).toHaveCount(0)
  await Editor.setSelections(new Uint32Array([0, 0, 0, 6]))
  await expect(chipLabel).toHaveText('1 line selected')
  await expect(chipLabel).toHaveAttribute('title', 'math.js#L1')
  await Main.closeAllEditors()
  await expect(chip).toHaveCount(0)
}
