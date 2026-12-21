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

export const name = 'claude.virtual-dom-view.question-multi-enter'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          multiSelect: true,
          options: [{ label: 'Unit tests' }, { label: 'Lint' }, { label: 'Type check' }],
          question: 'Which checks should run?',
        },
      ]),
      ...textEvents('Running unit tests and lint.', 'mock-message-2'),
      successResult('Running unit tests and lint.'),
    ],
  })

  await submitPrompt(Command, 'Ask me which checks to run')

  const card = Locator('.ClaudeQuestion')
  const first = Locator('#ClaudeQuestionOption-0-0')
  const second = Locator('#ClaudeQuestionOption-0-1')
  const third = Locator('#ClaudeQuestionOption-0-2')
  const submit = Locator('.ClaudeQuestionSubmit')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeFocused()
  await expect(first).toHaveAttribute('role', 'checkbox')

  // Space toggles the highlighted option, so two options are checked.
  await KeyBoard.press('Space')
  await expect(first).toHaveAttribute('aria-checked', 'true')
  await KeyBoard.press('ArrowDown')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')
  await KeyBoard.press('Space')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(first).toHaveAttribute('aria-checked', 'true')
  await expect(third).toHaveAttribute('aria-checked', 'false')
  await expect(submit).toHaveJSProperty('disabled', false)

  // Enter submits both answers.
  await KeyBoard.press('Enter')
  await expect(card).toHaveCount(0)
  // The answered question is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Which checks should run?': 'Unit tests, Lint' }))
  await expect(status).toHaveText('')
}
