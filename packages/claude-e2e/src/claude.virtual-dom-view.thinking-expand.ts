import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  messageStartEvent,
  submitPrompt,
  successResult,
  textBlockEvents,
  thinkingEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-expand'

// The row of the first turn, whose thinking is the content block at index 0.
const toggle = 'toggleTool:thinking:run-1:0'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [messageStartEvent(), ...thinkingEvents('Weighing the options.'), ...textBlockEvents('Use option B.', 1), successResult('Use option B.')],
  })

  await submitPrompt(Command, 'Which option?')

  const header = Locator('.ClaudeThinkingHeader')
  const thinkingText = Locator('.ClaudeThinkingText')
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(thinkingText).toHaveCount(0)

  // Clicking the row shows the thinking text.
  await clickButton(Command, toggle)
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(thinkingText).toHaveText('Weighing the options.')

  // Clicking it again hides the text.
  await clickButton(Command, toggle)
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(thinkingText).toHaveCount(0)
}
