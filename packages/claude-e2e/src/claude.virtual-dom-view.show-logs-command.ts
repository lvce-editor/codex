import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.show-logs-command'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  const channel = Locator('[name="output"]')
  const content = Locator('.OutputContent')

  // Before the CLI wrote anything.
  await Command.executeExtensionCommand('claude.showLogs')

  await expect(channel).toHaveValue('claude-code')
  await expect(content).toContainText('The Claude Code CLI has not written any logs yet.')

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeErrorBanner')
  await expect(banner).toContainText('Claude Code process exited with code 1.')

  await Command.executeExtensionCommand('claude.showLogs')

  await expect(channel).toHaveValue('claude-code')
  await expect(content).toContainText('Invalid API key')
  await expect(content).toContainText('Claude Code process exited with code 1.')
}
