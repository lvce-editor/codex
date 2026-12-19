import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-block-label'

const answer = 'Here is the code:\n\n```ts\nconst answer: number = 42\n```'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(answer), successResult(answer)],
  })

  await submitPrompt(Command, 'Show a TypeScript block')

  const codeBlock = Locator('.ClaudeAssistantText .ClaudeCodeBlockFrame')
  const label = codeBlock.locator('.ClaudeCodeBlockLanguage')
  const copyButton = codeBlock.locator('.ClaudeCodeBlockCopyButton')
  const code = codeBlock.locator('pre.ClaudeCodeBlock')
  await expect(codeBlock).toHaveCount(1)
  // A fence with the language ts is labeled with its readable name.
  await expect(label).toHaveText('TypeScript')
  await expect(copyButton).toHaveCount(1)
  await expect(copyButton).toHaveAttribute('name', 'copyCodeBlock:run-1:0:0')
  await expect(copyButton).toHaveAttribute('title', 'Copy code')
  await expect(code).toHaveText('const answer: number = 42')
}
