import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-diff-not-diff-language'

// Only diff blocks are colored. Lines of other blocks keep their plain text.
const reply = ['```js', '-const a = 1', '+const a = 2', '```', '', '```', '-no language', '+no language', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the code')

  const codeBlocks = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const lines = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLine')
  const allAdded = Locator('.ClaudeAssistantText .ClaudeCodeLineAdded')
  const allRemoved = Locator('.ClaudeAssistantText .ClaudeCodeLineRemoved')
  await expect(codeBlocks).toHaveCount(2)
  await expect(allAdded).toHaveCount(0)
  await expect(allRemoved).toHaveCount(0)
  await expect(lines).toHaveCount(4)
  const jsRemoved = lines.nth(0)
  const jsAdded = lines.nth(1)
  const plainRemoved = lines.nth(2)
  const plainAdded = lines.nth(3)
  await expect(jsRemoved).toHaveClass('ClaudeCodeLine')
  await expect(jsRemoved).toHaveText('-const a = 1')
  await expect(jsAdded).toHaveClass('ClaudeCodeLine')
  await expect(jsAdded).toHaveText('+const a = 2')
  await expect(plainRemoved).toHaveClass('ClaudeCodeLine')
  await expect(plainRemoved).toHaveText('-no language')
  await expect(plainAdded).toHaveClass('ClaudeCodeLine')
  await expect(plainAdded).toHaveText('+no language')
}
