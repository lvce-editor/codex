import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-after-send-error'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })
  const input = Locator('.ClaudeInput')
  const chip = Locator('.ClaudeComposerAttachments .ClaudeAttachment')
  const status = Locator('.ClaudeRunStatus')
  const error = Locator('.ClaudeEntry .ClaudeErrorMessage')
  const stderr = Locator('.ClaudeErrorStderr')

  // The prompt has an attachment, which sending removes from the composer.
  await Command.executeExtensionCommand('claude.addToChat', `${tmpDir}/math.js`)
  await expect(chip).toHaveCount(1)
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await setPrompt(Command, 'Hello')
  await KeyBoard.press('Enter')

  // The error is shown, and the prompt keeps the focus to try again.
  await expect(status).toHaveText('Failed')
  await expect(error).toHaveText('Claude Code process exited with code 1.')
  await expect(stderr).toHaveText('Invalid API key')
  await expect(chip).toHaveCount(0)
  await expect(input).toBeFocused()
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Hello')
}
