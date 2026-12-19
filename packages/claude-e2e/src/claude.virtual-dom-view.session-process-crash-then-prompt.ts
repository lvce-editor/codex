import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-process-crash-then-prompt'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [{ events: textEvents('Partial answer'), exitCode: 1, prompt: 'Crash', stderr: 'The Claude CLI crashed.' }],
  })
  const statuses = Locator('.ClaudeRunStatus')
  const outputs = Locator('.ClaudeAssistantText')
  const thirdOutput = outputs.nth(2)
  const thirdStatus = statuses.nth(2)
  const failed = Locator('.ClaudeEntryError-exitCode')
  const failedOutput = failed.locator('.ClaudeAssistantText')
  const failedError = failed.locator('.ClaudeErrorMessage')
  const failedStatus = failed.locator('.ClaudeRunStatus')

  await submitPrompt(Command, 'First')
  await expect(statuses).toHaveText('')

  // The CLI process exits during the second prompt of the session.
  await submitPrompt(Command, 'Crash')
  await expect(failedStatus).toHaveText('Failed')
  await expect(failedOutput).toHaveText('Partial answer')
  await expect(failedError).toHaveText('Claude Code process exited with code 1.')
  const failedStderr = failed.locator('.ClaudeErrorStderr')
  await expect(failedStderr).toHaveText('The Claude CLI crashed.')

  // The next prompt resumes the session in a new process.
  await submitPrompt(Command, 'Next')
  await expect(thirdStatus).toHaveText('')
  await expect(thirdOutput).toHaveText('[resumed mock-session-1] Mock Claude received: Next')
}
