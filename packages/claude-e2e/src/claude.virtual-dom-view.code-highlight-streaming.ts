import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-highlight-streaming'

// The first block arrives in several chunks; the second fence is still open
// when the reply ends.
const chunks = ['Before\n```js\nconst fir', 'st = 1\n', 'const second = 2\n``', '`\nAfter\n```js\n', 'const third = 3']

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks,
    delayMs: 100,
  })

  await submitPrompt(Command, 'Stream some code')

  const output = Locator('.ClaudeAssistantText')
  const codeBlocks = output.locator('pre.ClaudeCodeBlock')
  const firstBlock = codeBlocks.nth(0)
  const lastBlock = codeBlocks.nth(1)
  const spinner = Locator('.ClaudeRunSpinner')
  const numbers = firstBlock.locator('.Token.Numeric')
  const firstNumber = numbers.nth(0)
  const secondNumber = numbers.nth(1)
  const lastNumber = lastBlock.locator('.Token.Numeric')
  await expect(output).toContainText('After')
  await expect(codeBlocks).toHaveCount(2)
  await expect(spinner).toHaveCount(0)
  await expect(firstBlock).toHaveText('const first = 1const second = 2')
  await expect(numbers).toHaveCount(2)
  await expect(firstNumber).toHaveText('1')
  await expect(secondNumber).toHaveText('2')
  // The unclosed block at the end of the reply is rendered and highlighted too.
  await expect(lastBlock).toHaveText('const third = 3')
  await expect(lastNumber).toHaveText('3')
}
