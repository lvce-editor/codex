import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-block-copy'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('```ts\nconst a = 1\nconst b = 2\n```'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'ls' }),
      toolResultEvent('tool-1', 'tool-output-that-is-not-copied.txt'),
      ...textEvents('Second block:\n\n```js\nlet x = 1\n```', 'mock-message-2'),
      successResult('Second block'),
    ],
  })

  await submitPrompt(Command, 'Show two code blocks')

  const copyButtons = Locator('.ClaudeCodeBlockCopyButton')
  await expect(copyButtons).toHaveCount(2)
  // The button of each block is named for its text block (0 and 2, the tool call is 1) and its code block.
  const firstButton = copyButtons.nth(0)
  const secondButton = copyButtons.nth(1)
  await expect(firstButton).toHaveAttribute('name', 'copyCodeBlock:run-1:0:0')
  await expect(secondButton).toHaveAttribute('name', 'copyCodeBlock:run-1:2:0')

  // Only the source of the block is copied: no fences, no language and no trailing newline.
  await clickButton(Command, 'copyCodeBlock:run-1:0:0')
  await ClipBoard.shouldHaveText('const a = 1\nconst b = 2')

  await clickButton(Command, 'copyCodeBlock:run-1:2:0')
  await ClipBoard.shouldHaveText('let x = 1')
}
