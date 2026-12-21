import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.running-verb-setting'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  await Settings.update({ 'claude.spinnerVerbs': ['Testing'] })
  try {
    await useMockDataAndShowClaude(Command, { hang: true })
    // The settings are read when the prompt gets the focus.
    await focusPrompt(Command)
    await submitPrompt(Command, 'Long task')

    const status = Locator('.ClaudeRunStatus')
    await expect(status).toHaveText('Testing…')

    await Command.executeExtensionCommand('claude.stop')
    await expect(status).toHaveText('Stopped')
  } finally {
    await Settings.update({ 'claude.spinnerVerbs': [] })
  }
}
