import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, promptLines, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.composer-grow-twelve-lines'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const statuses = Locator('.ClaudeRunStatus')

  // Shift+Enter starts a new line instead of sending the prompt.
  await focusPrompt(Command)
  await setPrompt(Command, 'Line 1')
  await KeyBoard.press('Shift+Enter')
  await expect(statuses).toHaveCount(0)
  await expect(input).toHaveValue('Line 1')

  // The browser inserts the new lines, and the prompt grows with them. Like
  // in the Claude Code VS Code extension, all twelve lines are visible: each
  // line is 19.5px high, plus 14px padding.
  await setPrompt(Command, promptLines(12))
  await expect(input).toHaveValue(promptLines(12))
  await expect(input).toHaveCSS('height', '248px')
  await expect(input).toHaveJSProperty('scrollHeight', 248)
  await expect(input).toHaveJSProperty('clientHeight', 248)
  await expect(statuses).toHaveCount(0)

  // The tests share one page.
  await setPrompt(Command, '')
}
