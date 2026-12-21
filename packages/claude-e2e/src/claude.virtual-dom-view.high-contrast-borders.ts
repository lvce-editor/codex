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

export const name = 'claude.virtual-dom-view.high-contrast-borders'

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  await ColorTheme.setColorTheme('high-contrast')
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

  // The contrast border of the high contrast theme is #6FC3DF, which is rgb(111, 195, 223).
  const contrastBorder = 'rgb(111, 195, 223)'
  const bashBlock = Locator('.ClaudeToolCall .ClaudeBashBlock')
  const bashOutput = Locator('.ClaudeToolCall .ClaudeBashOutput')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const codeBlock = Locator('.ClaudeCodeBlock').nth(0)
  const composer = Locator('.ClaudeComposer')

  // The OUT row and its divider are shown once the row is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(bashBlock).toHaveCSS('border-left-style', 'solid')
  await expect(bashBlock).toHaveCSS('border-left-color', contrastBorder)
  await expect(bashOutput).toHaveCSS('border-top-color', contrastBorder)
  await expect(codeBlock).toHaveCSS('border-left-style', 'solid')
  await expect(codeBlock).toHaveCSS('border-left-color', contrastBorder)
  await expect(composer).toHaveCSS('border-left-style', 'solid')
  await expect(composer).toHaveCSS('border-left-color', contrastBorder)
  await expect(toolResult).toHaveCSS('scrollbar-width', 'thin')
}
