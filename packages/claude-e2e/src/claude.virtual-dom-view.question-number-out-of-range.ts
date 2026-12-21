import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { askQuestionEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.question-number-out-of-range'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }, { label: 'Inline' }],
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
  const third = Locator('#ClaudeQuestionOption-0-2')
  const submit = Locator('.ClaudeQuestionSubmit')

  await expect(card).toBeFocused()

  // With three options and Other there are four numbers, so 9 has no option.
  await KeyBoard.press('9')
  // The highlight moves after the key, so the check below cannot pass before
  // the 9 key was handled while the highlight still sits on the first option.
  await KeyBoard.press('ArrowDown')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')

  await expect(first).toHaveAttribute('aria-checked', 'false')
  await expect(second).toHaveAttribute('aria-checked', 'false')
  await expect(third).toHaveAttribute('aria-checked', 'false')
  await expect(submit).toHaveJSProperty('disabled', true)
}
