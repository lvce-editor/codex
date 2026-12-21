import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.stop-button-accent'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { hang: true })
  await submitPrompt(Command, 'Long task')

  // The Stop button is a filled accent button, like the Send button, while
  // Claude works. The accent is the Claude orange #c6613f.
  const stop = Locator('.ClaudeStopButton')
  await expect(stop).toHaveCount(1)
  await expect(stop).toHaveCSS('background-color', 'rgb(198, 97, 63)')

  await Command.executeExtensionCommand('claude.stop')
  await expect(stop).toHaveCount(0)
}
