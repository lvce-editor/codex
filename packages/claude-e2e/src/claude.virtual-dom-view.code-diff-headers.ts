import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-diff-headers'

// The file and hunk headers start with + or -, or with @@, but they are not changes.
const reply = ['```diff', '--- a/file.ts', '+++ b/file.ts', '@@ -1,2 +1,2 @@', ' unchanged', '+changed', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the diff headers')

  const lines = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLine')
  const removedHeader = lines.nth(0)
  const addedHeader = lines.nth(1)
  const hunkHeader = lines.nth(2)
  const contextLine = lines.nth(3)
  const addedLine = lines.nth(4)
  const added = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLineAdded')
  const removed = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLineRemoved')
  await expect(lines).toHaveCount(5)
  await expect(removedHeader).toHaveText('--- a/file.ts')
  await expect(removedHeader).toHaveClass('ClaudeCodeLine')
  await expect(addedHeader).toHaveText('+++ b/file.ts')
  await expect(addedHeader).toHaveClass('ClaudeCodeLine')
  await expect(hunkHeader).toHaveText('@@ -1,2 +1,2 @@')
  await expect(hunkHeader).toHaveClass('ClaudeCodeLine')
  await expect(contextLine).toHaveText(' unchanged')
  await expect(contextLine).toHaveClass('ClaudeCodeLine')
  await expect(addedLine).toHaveClass('ClaudeCodeLineAdded')
  await expect(added).toHaveCount(1)
  await expect(removed).toHaveCount(0)
}
