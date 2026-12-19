import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.crash-no-stderr'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const header = Locator('.ClaudeErrorBanner .ClaudeErrorMessage')
  const stderr = Locator('.ClaudeErrorStderr')
  await expect(header).toHaveText('Claude Code process exited with code 1.')
  await expect(stderr).toHaveCount(0)
}
