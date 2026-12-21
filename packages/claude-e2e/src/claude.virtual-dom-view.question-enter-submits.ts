import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answeredQuestionsText,
  askQuestionEvents,
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.question-enter-submits'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('I will put multiply in a new file.', 'mock-message-2'),
      successResult('I will put multiply in a new file.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const second = Locator('#ClaudeQuestionOption-0-1')
  const hint = Locator('.ClaudeQuestionHint')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')
  const input = Locator('.ClaudeInput')

  await expect(card).toBeFocused()
  await KeyBoard.press('ArrowDown')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')

  // The first Enter chooses New file.
  await KeyBoard.press('Enter')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(hint).toHaveText('Enter to submit · Esc to cancel')

  // The second Enter sends the answer and the turn continues.
  await KeyBoard.press('Enter')
  await expect(card).toHaveCount(0)
  // The answered question is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'New file' }))
  await expect(status).toHaveText('')
  await expect(input).toBeFocused()
}
