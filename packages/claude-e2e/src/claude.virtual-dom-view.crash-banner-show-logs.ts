import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.crash-banner-show-logs'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  await submitPrompt(Command, 'Hello')

  await clickButton(Command, 'showErrorLogs:run-1')

  const channel = Locator('[name="output"]')
  const content = Locator('.OutputContent')
  await expect(channel).toHaveValue('claude-code')
  await expect(content).toContainText('Claude Code process exited with code 1.')
  await expect(content).toContainText('Invalid API key')
}
