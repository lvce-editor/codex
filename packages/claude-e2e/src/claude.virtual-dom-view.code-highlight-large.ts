import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-highlight-large'

const lineCount = 2000

const code = Array.from({ length: lineCount }, (_, index) => `const value${index + 1} = ${index + 1}`)

const reply = ['A large block:', '```js', ...code, '```', 'The end.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show me a large block')

  const output = Locator('.ClaudeAssistantText')
  const codeBlock = output.locator('pre.ClaudeCodeBlock')
  const lines = codeBlock.locator('.ClaudeCodeLine')
  const lastLine = lines.nth(lineCount - 1)
  const lastNumber = lastLine.locator('.Token.Numeric')
  await expect(output).toContainText('The end.')
  await expect(lines).toHaveCount(lineCount)
  // The whole block is highlighted, up to its last line.
  await expect(lastNumber).toHaveText(String(lineCount))
  await expect(lastLine).toHaveText(`const value${lineCount} = ${lineCount}`)
}
