import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-wrap-long-line'

// A 300 character line without spaces is the worst case for wrapping.
const longLine = '0123456789'.repeat(30)
const reply = ['```', longLine, 'short', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the long line')

  const codeBlock = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const lines = codeBlock.locator('.ClaudeCodeLine')
  // The block wraps instead of scrolling sideways: no pre-formatting and
  // anywhere-wrapping, so no horizontal scrollbar appears.
  await expect(codeBlock).toHaveCSS('whiteSpace', 'pre-wrap')
  await expect(codeBlock).toHaveCSS('overflowWrap', 'anywhere')
  await expect(lines).toHaveCount(2)
  const first = lines.nth(0)
  const second = lines.nth(1)
  await expect(first).toHaveText(longLine)
  await expect(second).toHaveText('short')
}
