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
  const allAdded = Locator('.ClaudeAssistantText .ClaudeCodeLineAdded')
  const allRemoved = Locator('.ClaudeAssistantText .ClaudeCodeLineRemoved')
  const jsFirstLine = codeBlocks.nth(0).locator('.ClaudeCodeLine').nth(0)
  const plainSecondLine = codeBlocks.nth(1).locator('.ClaudeCodeLine').nth(1)
  await expect(codeBlocks).toHaveCount(2)
  await expect(allAdded).toHaveCount(0)
  await expect(allRemoved).toHaveCount(0)
  await expect(jsFirstLine).toHaveText('-const a = 1')
  await expect(plainSecondLine).toHaveText('+no language')
}
