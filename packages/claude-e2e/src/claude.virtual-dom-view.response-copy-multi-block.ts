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

export const name = 'claude.virtual-dom-view.response-copy-multi-block'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Listing the **files**.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'ls' }),
      toolResultEvent('tool-1', 'tool-output-that-is-not-copied.txt'),
      ...textEvents('There is *one* file.', 'mock-message-2'),
      successResult('There is *one* file.'),
    ],
  })

  await submitPrompt(Command, 'List the files')

  const status = Locator('.ClaudeRunStatus')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const copyButton = Locator('.ClaudeCopyResponseButton')
  await expect(status).toHaveText('')
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toContainText('tool-output-that-is-not-copied.txt')
  await expect(copyButton).toHaveCount(1)

  await clickButton(Command, 'copyResponse:run-1')
  // Both text parts are copied, without the tool call and its output.
  await ClipBoard.shouldHaveText('Listing the **files**.\n\nThere is *one* file.')
}
