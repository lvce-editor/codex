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

export const name = 'claude.virtual-dom-view.dark-theme-unchanged'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('```ts\nconst a = 1\n```'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'ls' }),
      toolResultEvent('tool-1', 'file-a.ts\nfile-b.ts'),
      ...textEvents('Done.', 'mock-message-2'),
      successResult('Done.'),
    ],
  })

  await submitPrompt(Command, 'List files')

  // Without a contrast border, the cards and the composer keep their own border colors.
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const codeBlock = Locator('.ClaudeCodeBlock').nth(0)
  const composer = Locator('.ClaudeComposer')

  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveCSS('border-left-style', 'solid')
  await expect(toolResult).toHaveCSS('border-left-color', 'rgb(60, 60, 60)')
  await expect(codeBlock).toHaveCSS('border-left-color', 'rgb(60, 60, 60)')
  await expect(composer).toHaveCSS('border-left-color', 'rgb(60, 60, 60)')
}
