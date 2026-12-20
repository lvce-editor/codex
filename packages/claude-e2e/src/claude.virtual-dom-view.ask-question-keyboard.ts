import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  answeredQuestionsText,
  askQuestionEvents,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.ask-question-keyboard'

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
  const focused = Locator('.ClaudeQuestionOptionFocused .ClaudeQuestionOptionLabel')
  const first = Locator('#ClaudeQuestionOption-0-0')
  const second = Locator('#ClaudeQuestionOption-0-1')
  const submit = Locator('.ClaudeQuestionSubmit')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')
  const input = Locator('.ClaudeInput')

  // The card takes the focus, with the first option highlighted.
  await expect(card).toBeFocused()
  await expect(focused).toHaveText('math.js')

  // Up wraps around to Other, Down moves back through the options.
  await KeyBoard.press('ArrowUp')
  await expect(focused).toHaveText('Other')
  await KeyBoard.press('ArrowDown')
  await expect(focused).toHaveText('math.js')
  await KeyBoard.press('ArrowDown')
  await expect(focused).toHaveText('New file')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')

  // Enter does nothing while no option is chosen.
  await KeyBoard.press('Enter')
  await expect(card).toBeVisible()

  // Space chooses the highlighted option.
  await KeyBoard.press('Space')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(first).toHaveAttribute('aria-checked', 'false')
  await expect(submit).toHaveJSProperty('disabled', false)

  // Enter sends the answer.
  await KeyBoard.press('Enter')
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'New file' }))
  await expect(status).toHaveText('')
  await expect(input).toBeFocused()
}
