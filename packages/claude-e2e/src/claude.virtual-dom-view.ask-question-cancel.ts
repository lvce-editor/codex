import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { askQuestionEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.ask-question-cancel'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('Okay, I will not change anything.', 'mock-message-2'),
      successResult('Okay, I will not change anything.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const tool = Locator('.ClaudeToolCall')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const answer = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const input = Locator('.ClaudeInput')

  await expect(card).toBeFocused()

  // Escape cancels the questions instead of stopping Claude. The tool is
  // denied and Claude continues the turn.
  await KeyBoard.press('Escape')
  await expect(card).toHaveCount(0)
  await expect(toolResult).toHaveText('The user declined to answer the questions.')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(answer).toHaveText('Okay, I will not change anything.')
  await expect(status).toHaveText('Done')
  // The prompt gets the focus back.
  await expect(input).toBeFocused()
}
