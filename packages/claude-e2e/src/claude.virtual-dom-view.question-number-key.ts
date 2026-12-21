import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { askQuestionEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.question-number-key'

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
  const first = Locator('#ClaudeQuestionOption-0-0')
  const second = Locator('#ClaudeQuestionOption-0-1')
  const firstNumber = Locator('#ClaudeQuestionOption-0-0 .ClaudeQuestionOptionNumber')
  const secondNumber = Locator('#ClaudeQuestionOption-0-1 .ClaudeQuestionOptionNumber')
  const submit = Locator('.ClaudeQuestionSubmit')

  // The options are numbered from 1.
  await expect(firstNumber).toHaveText('1')
  await expect(secondNumber).toHaveText('2')

  // Pressing 2 chooses the second option and highlights it.
  await KeyBoard.press('2')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(first).toHaveAttribute('aria-checked', 'false')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')
  await expect(submit).toHaveJSProperty('disabled', false)

  // Pressing 1 moves the choice to the first option.
  await KeyBoard.press('1')
  await expect(first).toHaveAttribute('aria-checked', 'true')
  await expect(second).toHaveAttribute('aria-checked', 'false')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-0')
}
