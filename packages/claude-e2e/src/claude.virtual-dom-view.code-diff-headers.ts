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

  const codeBlock = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const lines = codeBlock.locator('.ClaudeCodeLine')
  const fileRemovedHeader = lines.nth(0)
  const fileAddedHeader = lines.nth(1)
  const hunkHeader = lines.nth(2)
  const contextLine = lines.nth(3)
  const addedLine = codeBlock.locator('.ClaudeCodeLineAdded')
  const removedLine = codeBlock.locator('.ClaudeCodeLineRemoved')
  await expect(lines).toHaveCount(5)
  await expect(fileRemovedHeader).toHaveText('--- a/file.ts')
  await expect(fileRemovedHeader).not.toHaveClass('ClaudeCodeLineRemoved')
  await expect(fileAddedHeader).toHaveText('+++ b/file.ts')
  await expect(fileAddedHeader).not.toHaveClass('ClaudeCodeLineAdded')
  await expect(hunkHeader).toHaveText('@@ -1,2 +1,2 @@')
  await expect(hunkHeader).not.toHaveClass('ClaudeCodeLineAdded')
  await expect(hunkHeader).not.toHaveClass('ClaudeCodeLineRemoved')
  await expect(contextLine).not.toHaveClass('ClaudeCodeLineAdded')
  await expect(contextLine).not.toHaveClass('ClaudeCodeLineRemoved')
  await expect(addedLine).toHaveCount(1)
  await expect(removedLine).toHaveCount(0)
}
