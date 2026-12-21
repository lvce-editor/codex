import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.running-verb-setting-empty'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  await Settings.update({ 'claude.spinnerVerbs': [] })
  try {
    await useMockDataAndShowClaude(Command, { hang: true })
    // An empty list falls back to the default verbs, so the row still shows a
    // verb followed by an ellipsis.
    await focusPrompt(Command)
    await submitPrompt(Command, 'Long task')

    const status = Locator('.ClaudeRunStatus')
    await expect(status).toHaveClass('ClaudeRunStatusRunning')
    await expect(status).toContainText('…')

    await Command.executeExtensionCommand('claude.stop')
    await expect(status).toHaveText('Stopped')
  } finally {
    await Settings.update({ 'claude.spinnerVerbs': [] })
  }
}
