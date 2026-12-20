import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answeredQuestionsText,
  askQuestionEvents,
  clickButton,
  setQuestionOtherText,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.ask-question-submit-disabled'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('Using math.js.', 'mock-message-2'),
      successResult('Using math.js.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const submit = Locator('.ClaudeQuestionSubmit')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')

  // Submit stays disabled until an option is chosen.
  await expect(submit).toHaveJSProperty('disabled', true)
  await clickButton(Command, 'submitQuestion')
  await expect(card).toBeVisible()
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveCount(0)
  await expect(status).toHaveText('Running…')

  // Other needs text before the answer can be sent.
  await clickButton(Command, 'questionOption:0:2')
  await expect(submit).toHaveJSProperty('disabled', true)
  await setQuestionOtherText(Command, 0, ' '.repeat(3))
  await expect(submit).toHaveJSProperty('disabled', true)
  await setQuestionOtherText(Command, 0, 'In utils.js')
  await expect(submit).toHaveJSProperty('disabled', false)

  // Choosing an option enables it as well.
  await clickButton(Command, 'questionOption:0:0')
  await expect(submit).toHaveJSProperty('disabled', false)
  await clickButton(Command, 'submitQuestion')

  await expect(card).toHaveCount(0)
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'math.js' }))
  await expect(status).toHaveText('')
}
