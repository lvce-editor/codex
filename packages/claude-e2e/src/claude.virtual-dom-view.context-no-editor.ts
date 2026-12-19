import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-no-editor'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const output = Locator('.ClaudeAssistantText')
  const userAttachment = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')

  // Without an open editor there is no chip, and the prompt is sent alone.
  await expect(chip).toHaveCount(0)
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain')
  await expect(userAttachment).toHaveCount(0)

  // Closing the last editor removes the chip.
  await Main.openUri(`${tmpDir}/math.js`)
  await expect(chip).toHaveCount(1)
  await Main.closeAllEditors()
  await expect(chip).toHaveCount(0)
}
