import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.running-verb'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { hang: true })
  await submitPrompt(Command, 'Long task')

  // A running turn shows an animated glyph and a verb from the default list,
  // followed by an ellipsis, instead of the old Running… label.
  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(status).toContainText('…')
  const spinner = Locator('.ClaudeRunSpinner')
  await expect(spinner).toHaveCount(1)

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
