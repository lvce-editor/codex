import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.crash-banner'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Partial answer'],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeErrorBanner')
  const header = banner.locator('.ClaudeErrorMessage')
  const stderr = banner.locator('.ClaudeErrorStderr')
  await expect(header).toHaveText('Claude Code process exited with code 1.')
  await expect(stderr).toHaveText('Invalid API key')
}
