import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.crash-keeps-partial-output'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Partial answer'],
    exitCode: 137,
    stderr: 'Killed',
  })

  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-exitCode')
  const output = entry.locator('.ClaudeAssistantText')
  const error = entry.locator('.ClaudeErrorMessage')
  const status = entry.locator('.ClaudeRunStatus')
  await expect(status).toHaveText('Failed')
  await expect(output).toHaveText('Partial answer')
  await expect(error).toHaveText('Claude Code process exited with code 137.')
  const stderr = entry.locator('.ClaudeErrorStderr')
  await expect(stderr).toHaveText('Killed')
}
