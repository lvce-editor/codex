import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-highlight-unknown-language'

const reply = ['```foo', 'some <foo> & "code"', '```', 'And in JavaScript:', '```js', 'const answer = 42', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show me some code')

  const codeBlocks = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const unknownBlock = codeBlocks.nth(0)
  const jsBlock = codeBlocks.nth(1)
  const jsNumber = jsBlock.locator('.Token.Numeric')
  const unknownTokens = unknownBlock.locator('.Token')
  const unknownLines = unknownBlock.locator('.ClaudeCodeLine')
  await expect(codeBlocks).toHaveCount(2)
  // The block of the other language is highlighted, so the unknown language
  // did not stop the highlighting.
  await expect(jsNumber).toHaveText('42')
  // A language without syntax highlighting stays plain text.
  await expect(unknownBlock).toHaveText('some <foo> & "code"')
  await expect(unknownTokens).toHaveCount(0)
  await expect(unknownLines).toHaveCount(1)
}
