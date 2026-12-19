import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-active-file-dismiss'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.setFiles([
    { content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` },
    { content: '# Math\n', uri: `${tmpDir}/README.md` },
  ])
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command)

  const chip = Locator('.ClaudeActiveFile')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  const dismiss = Locator('.ClaudeActiveFile .ClaudeAttachmentRemove')
  const output = Locator('.ClaudeAssistantText')
  const userAttachment = Locator('.ClaudeEntryAttachments .ClaudeAttachmentLabel')

  await Main.openUri(`${tmpDir}/math.js`)
  await expect(chipLabel).toHaveText('math.js')
  await expect(dismiss).toHaveAttribute('title', 'Do not send math.js')

  // A dismissed file is not sent with the prompt.
  await clickButton(Command, 'dismissActiveFile')
  await expect(chip).toHaveCount(0)
  await submitPrompt(Command, 'Explain')
  await expect(output).toHaveText('Mock Claude received: Explain')
  await expect(userAttachment).toHaveCount(0)
  await expect(chip).toHaveCount(0)

  // The next active file shows its chip again.
  await Main.openUri(`${tmpDir}/README.md`)
  await expect(chipLabel).toHaveText('README.md')
  await Main.closeAllEditors()
}
