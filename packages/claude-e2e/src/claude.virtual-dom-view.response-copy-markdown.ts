import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-copy-markdown'

const answer = 'Use **bold** text and `code`:\n\n```js\nconst answer = 42\n```'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(answer), successResult(answer)],
  })

  await submitPrompt(Command, 'Show some Markdown')

  const status = Locator('.ClaudeRunStatus')
  const codeBlock = Locator('.ClaudeAssistantText pre.ClaudeCodeBlock')
  const copyButton = Locator('.ClaudeResponseActions .ClaudeCopyResponseButton')
  await expect(status).toHaveText('')
  await expect(codeBlock).toHaveText('const answer = 42')
  await expect(copyButton).toHaveCount(1)
  await expect(copyButton).toHaveAttribute('name', 'copyResponse:run-1')
  await expect(copyButton).toHaveAttribute('title', 'Copy response')

  await clickButton(Command, 'copyResponse:run-1')
  // The Markdown source is copied, with the bold markers and the fence.
  await ClipBoard.shouldHaveText(answer)
}
