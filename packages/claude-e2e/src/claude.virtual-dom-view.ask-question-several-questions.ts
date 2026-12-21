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

export const name = 'claude.virtual-dom-view.ask-question-several-questions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          header: 'Color',
          options: [{ label: 'Red' }, { label: 'Green' }, { label: 'Blue' }],
          question: 'Which color?',
        },
        {
          header: 'Fruits',
          multiSelect: true,
          options: [{ label: 'Apple' }, { label: 'Banana' }, { label: 'Cherry' }],
          question: 'Which fruits?',
        },
      ]),
      ...textEvents('Green apples and cherries.', 'mock-message-2'),
      successResult('Green apples and cherries.'),
    ],
  })

  await submitPrompt(Command, 'Ask me two questions')

  const card = Locator('.ClaudeQuestion')
  const items = Locator('.ClaudeQuestionItem')
  const titles = Locator('.ClaudeQuestionTitle')
  const headers = Locator('.ClaudeQuestionHeader')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const firstHeader = headers.nth(0)
  const secondHeader = headers.nth(1)
  const colorOption = Locator('#ClaudeQuestionOption-0-0')
  const fruitOption = Locator('#ClaudeQuestionOption-1-0')
  const submit = Locator('.ClaudeQuestionSubmit')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')

  // Both questions are shown in one card.
  await expect(items).toHaveCount(2)
  await expect(firstTitle).toHaveText('Which color?')
  await expect(secondTitle).toHaveText('Which fruits?')
  await expect(firstHeader).toHaveText('Color')
  await expect(secondHeader).toHaveText('Fruits')
  await expect(colorOption).toHaveAttribute('role', 'radio')
  await expect(fruitOption).toHaveAttribute('role', 'checkbox')

  // Every question needs an answer before Submit is enabled.
  await clickButton(Command, 'questionOption:0:1')
  await expect(submit).toHaveJSProperty('disabled', true)
  await clickButton(Command, 'questionOption:1:0')
  await clickButton(Command, 'questionOption:1:2')
  await expect(submit).toHaveJSProperty('disabled', false)
  await clickButton(Command, 'submitQuestion')

  // The answers are sent together.
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Which color?': 'Green', 'Which fruits?': 'Apple, Cherry' }))
  await expect(status).toHaveText('')
}
