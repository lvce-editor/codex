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

export const name = 'claude.virtual-dom-view.ask-question-other-text'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('I will put multiply in utils.js.', 'mock-message-2'),
      successResult('I will put multiply in utils.js.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const other = Locator('#ClaudeQuestionOption-0-2')
  const input = Locator('.ClaudeQuestionOtherInput')
  const card = Locator('.ClaudeQuestion')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const answer = Locator('.ClaudeAssistantText')

  // The text field for another answer appears when Other is chosen, and gets
  // the focus.
  await expect(input).toHaveCount(0)
  await clickButton(Command, 'questionOption:0:2')
  await expect(other).toHaveAttribute('aria-checked', 'true')
  await expect(input).toBeVisible()
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute('placeholder', 'Type your answer…')

  await setQuestionOtherText(Command, 0, 'In utils.js')
  await clickButton(Command, 'submitQuestion')

  // The typed text is sent as the answer.
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'In utils.js' }))
  await expect(answer).toHaveText('I will put multiply in utils.js.')
}
