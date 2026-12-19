import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-untitled'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  const output = Locator('.ClaudeAssistantText')
  const error = Locator('.ClaudeErrorMessage')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(chipLabel).toHaveText('math.js')

  // An untitled editor has no file that the Claude CLI could read, so it has
  // no chip.
  await Main.openUri('untitled:///1')
  // The tab of untitled:///1 is titled with its number.
  await expect(selectedTabTitle).toHaveText('1')
  await expect(chip).toHaveCount(0)
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain')
  await expect(error).toHaveCount(0)
  await Main.closeAllEditors()
}
