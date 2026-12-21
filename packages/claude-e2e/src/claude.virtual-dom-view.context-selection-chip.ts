import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-selection-chip'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n\nexport const sub = (a, b) => a - b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const selectionChip = Locator('.ClaudeActiveSelection')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const dismiss = Locator('.ClaudeActiveFile .ClaudeAttachmentRemove')
  const editorInput = Locator('.EditorInput textarea')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()
  await expect(chipLabel).toHaveText('math.js')
  await expect(selectionChip).toHaveCount(0)

  // Selecting a line shows it in the chip, like the Claude Code VS Code
  // extension.
  await Editor.setSelections(new Uint32Array([2, 0, 2, 6]))
  await expect(chipLabel).toHaveText('1 line selected')
  await expect(chipLabel).toHaveAttribute('title', 'math.js#L3')
  await expect(dismiss).toHaveAttribute('title', 'Do not send math.js#L3')
  await expect(chip).toHaveCount(1)

  // Selecting several lines shows their number.
  await Editor.setSelections(new Uint32Array([0, 7, 2, 12]))
  await expect(chipLabel).toHaveText('3 lines selected')
  await expect(chipLabel).toHaveAttribute('title', 'math.js#L1-3')
  await Main.closeAllEditors()
  await expect(chip).toHaveCount(0)
}
