import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-wrap-copy-unchanged'

// Wrapping is only visual: each source line keeps its own text, so copying the
// block yields these lines and nothing else.
const sourceLines = ['const first = "' + '0123456789'.repeat(20) + '"', '', 'const second = 2']
const reply = ['```ts', ...sourceLines, '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the code')

  const lines = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock .ClaudeCodeLine')
  await expect(lines).toHaveCount(3)
  const first = lines.nth(0)
  const last = lines.nth(2)
  await expect(first).toHaveText(sourceLines[0])
  await expect(last).toHaveText(sourceLines[2])
}
