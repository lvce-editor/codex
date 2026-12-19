import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-highlight-js'

const reply = ['Here is the code:', '```js', 'const answer = 42', 'console.log("answer", answer)', '```'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show me some JavaScript')

  // The block is tokenized by the syntax highlighting of the editor, so its
  // tokens get the classes that the color theme colors.
  const codeBlock = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const lines = codeBlock.locator('.ClaudeCodeLine')
  const number = codeBlock.locator('.Token.Numeric')
  const string = codeBlock.locator('.Token.String')
  await expect(number).toHaveText('42')
  await expect(string).toHaveText('answer')
  await expect(lines).toHaveCount(2)
  // The text of the block stays exactly the source.
  await expect(codeBlock).toHaveText('const answer = 42console.log("answer", answer)')
}
