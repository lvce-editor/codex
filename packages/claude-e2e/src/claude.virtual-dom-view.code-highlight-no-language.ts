import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-highlight-no-language'

const reply = ['```', 'const plain = 1', '```', 'With a language:', '```js', 'const answer = 42', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show me some code')

  const codeBlocks = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const plainBlock = codeBlocks.nth(0)
  const jsBlock = codeBlocks.nth(1)
  const jsNumber = jsBlock.locator('.Token.Numeric')
  const plainTokens = plainBlock.locator('.Token')
  await expect(codeBlocks).toHaveCount(2)
  await expect(jsNumber).toHaveText('42')
  // A fence without a language is not highlighted, even when the code looks
  // like JavaScript.
  await expect(plainBlock).toHaveText('const plain = 1')
  await expect(plainTokens).toHaveCount(0)
}
