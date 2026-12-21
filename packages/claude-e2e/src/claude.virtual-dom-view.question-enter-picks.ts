import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { askQuestionEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.question-enter-picks'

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
  const submit = Locator('.ClaudeQuestionSubmit')
  const hint = Locator('.ClaudeQuestionHint')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')

  // Nothing is chosen, so Submit is disabled and only Escape is offered.
  await expect(card).toBeFocused()
  await expect(submit).toHaveJSProperty('disabled', true)
  await expect(hint).toHaveText('Esc to cancel')

  await KeyBoard.press('ArrowDown')
  await expect(card).toHaveAttribute('aria-activedescendant', 'ClaudeQuestionOption-0-1')

  // Enter chooses the highlighted option, and the answer can now be submitted.
  await KeyBoard.press('Enter')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(first).toHaveAttribute('aria-checked', 'false')
  await expect(submit).toHaveJSProperty('disabled', false)
  await expect(hint).toHaveText('Enter to submit · Esc to cancel')

  // The answer is not sent yet: the card stays and no result is shown.
  await expect(card).toBeVisible()
  await expect(toolResult).toHaveCount(0)
}
