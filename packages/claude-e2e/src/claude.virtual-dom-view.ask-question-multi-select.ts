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

export const name = 'claude.virtual-dom-view.ask-question-multi-select'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          multiSelect: true,
          options: [{ label: 'Unit tests' }, { label: 'Lint' }, { label: 'Type check' }],
          question: 'Which checks should run?',
        },
      ]),
      ...textEvents('Running unit tests and type check.', 'mock-message-2'),
      successResult('Running unit tests and type check.'),
    ],
  })

  await submitPrompt(Command, 'Ask me which checks to run')

  const first = Locator('#ClaudeQuestionOption-0-0')
  const second = Locator('#ClaudeQuestionOption-0-1')
  const third = Locator('#ClaudeQuestionOption-0-2')
  const card = Locator('.ClaudeQuestion')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')

  await expect(first).toHaveAttribute('role', 'checkbox')

  // Several options can be checked, and a click on a checked option unchecks
  // it.
  await clickButton(Command, 'questionOption:0:0')
  await clickButton(Command, 'questionOption:0:1')
  await clickButton(Command, 'questionOption:0:2')
  await clickButton(Command, 'questionOption:0:1')
  await expect(first).toHaveAttribute('aria-checked', 'true')
  await expect(second).toHaveAttribute('aria-checked', 'false')
  await expect(third).toHaveAttribute('aria-checked', 'true')

  await clickButton(Command, 'submitQuestion')

  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Which checks should run?': 'Unit tests, Type check' }))
  await expect(status).toHaveText('')
}
