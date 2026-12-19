import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-active-file-setting-off'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, Workspace }) => {
  await Settings.update({
    'claude.attachOpenFile': false,
  })
  try {
    const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
    await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
    await Workspace.setUri(tmpDir)
    await useMockDataAndShowClaude(Command)

    const chip = Locator('.ClaudeActiveFile')
    const chipLabel = Locator('.ClaudeActiveFileLabel')
    const output = Locator('.ClaudeAssistantText')

    // With claude.attachOpenFile off, the open file has no chip and is not
    // sent.
    await Main.openUri(`${tmpDir}/math.js`)
    await submitPrompt(Command, 'Explain')
    await expect(output).toHaveText('Mock Claude received: Explain')
    await expect(chip).toHaveCount(0)

    // The settings are read again when the prompt gets the focus.
    await Settings.update({
      'claude.attachOpenFile': true,
    })
    await focusPrompt(Command)
    await expect(chipLabel).toHaveText('math.js')
    await Main.closeAllEditors()
  } finally {
    await Settings.update({
      'claude.attachOpenFile': true,
    })
  }
}
