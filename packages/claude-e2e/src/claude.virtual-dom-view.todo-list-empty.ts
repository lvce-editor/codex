// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-list-empty'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Clearing the plan.'),
      ...toolUseEvents('tool-1', 'TodoWrite', { todos: [] }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('The plan is cleared.', 'mock-message-2'),
      successResult('The plan is cleared.'),
    ],
  })

  await submitPrompt(Command, 'Clear the plan')

  const card = Locator('.ClaudeTodoCall')
  const empty = card.locator('.ClaudeTodoEmpty')
  const items = card.locator('.ClaudeTodoItem')
  const count = card.locator('.ClaudeTodoCount')
  const answer = Locator('.ClaudeAssistantText').nth(1)
  await expect(card).toHaveCount(1)
  await expect(empty).toHaveText('No todos')
  await expect(items).toHaveCount(0)
  await expect(count).toHaveCount(0)
  await expect(answer).toHaveText('The plan is cleared.')
}
