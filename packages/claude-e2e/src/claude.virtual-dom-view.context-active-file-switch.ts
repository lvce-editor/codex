import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-active-file-switch'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.setFiles([
    { content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` },
    { content: '# Math\n', uri: `${tmpDir}/README.md` },
    { content: 'export const id = (x) => x\n', uri: `${tmpDir}/src/util.js` },
  ])
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const output = Locator('.ClaudeAssistantText')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(chipLabel).toHaveText('math.js')

  // The chip follows the active editor.
  await Main.openUri(`${tmpDir}/README.md`)
  await expect(chipLabel).toHaveText('README.md')
  await expect(chip).toHaveCount(1)

  // Files in folders show their name, with the workspace relative path as the
  // title.
  await Main.openUri(`${tmpDir}/src/util.js`)
  await expect(chipLabel).toHaveText('util.js')
  await expect(chipLabel).toHaveAttribute('title', 'src/util.js')

  // Only the active file is sent.
  await submitPrompt(Command, 'Explain')
  // The reply repeats the prompt; its paragraphs have no separator in the text.
  await expect(output).toHaveText('Mock Claude received: Explain@src/util.js')
  await Main.closeAllEditors()
}
