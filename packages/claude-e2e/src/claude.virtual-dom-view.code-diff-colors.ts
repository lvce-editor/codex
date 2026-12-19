import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-diff-colors'

const reply = ['```diff', '-const total = 1', '+const total = 2', ' console.log(total)', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the diff')

  const added = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLineAdded')
  const removed = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLineRemoved')
  const contextLine = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLine').nth(2)
  await expect(added).toHaveCount(1)
  await expect(added).toHaveText('+const total = 2')
  await expect(removed).toHaveCount(1)
  await expect(removed).toHaveText('-const total = 1')
  // Context lines keep only the plain line class.
  await expect(contextLine).toHaveText(' console.log(total)')
  await expect(contextLine).toHaveClass('ClaudeCodeLine')
}
