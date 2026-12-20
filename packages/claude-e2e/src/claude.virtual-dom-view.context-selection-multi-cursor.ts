import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-selection-multi-cursor'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n\nexport const sub = (a, b) => a - b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const editorInput = Locator('.EditorInput textarea')
  const output = Locator('.ClaudeAssistantText')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(editorInput).toBeFocused()

  // With several selections, like the Claude Code VS Code extension, only the
  // first one is shown and sent.
  await Editor.setSelections(new Uint32Array([0, 0, 0, 6, 2, 0, 2, 6]))
  await Editor.shouldHaveSelections(new Uint32Array([0, 0, 0, 6, 2, 0, 2, 6]))
  await expect(chipLabel).toHaveText('1 line selected')
  await expect(chipLabel).toHaveAttribute('title', 'math.js#L1')
  await expect(chip).toHaveCount(1)
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain@math.js#L1')
  await Main.closeAllEditors()
}
