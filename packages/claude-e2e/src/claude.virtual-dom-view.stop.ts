import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.stop'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Working on it'],
    hang: true,
  })
  await submitPrompt(Command, 'Long task')

  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const stop = Locator('.ClaudeStopButton')
  await expect(output).toHaveText('Working on it')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(stop).toBeVisible()

  await Command.executeExtensionCommand('claude.stop')

  const send = Locator('.ClaudeSubmitButton')
  await expect(status).toHaveText('Stopped')
  await expect(stop).toHaveCount(0)
  await expect(send).toBeVisible()
}
