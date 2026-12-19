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

export const name = 'claude.virtual-dom-view.todo-list-updates'

const todos = (statuses: readonly string[]): Readonly<Record<string, unknown>> => ({
  todos: ['Read math.js', 'Add multiply', 'Add a test'].map((content, index) => ({ activeForm: content, content, status: statuses[index] })),
})

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', todos(['in_progress', 'pending', 'pending'])),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...toolUseEvents('tool-2', 'TodoWrite', todos(['completed', 'in_progress', 'pending'])),
      toolResultEvent('tool-2', 'Todos have been modified successfully.'),
      ...toolUseEvents('tool-3', 'TodoWrite', todos(['completed', 'completed', 'completed'])),
      toolResultEvent('tool-3', 'Todos have been modified successfully.'),
      ...textEvents('The plan is complete.', 'mock-message-2'),
      successResult('The plan is complete.'),
    ],
  })

  await submitPrompt(Command, 'Plan multiply')

  const cards = Locator('.ClaudeTodoCall')
  const first = cards.nth(0)
  const firstInProgress = first.locator('.ClaudeTodoItemInProgress')
  const firstPending = first.locator('.ClaudeTodoItemPending')
  const firstCount = first.locator('.ClaudeTodoCount')
  const second = cards.nth(1)
  const secondCompleted = second.locator('.ClaudeTodoItemCompleted')
  const secondInProgress = second.locator('.ClaudeTodoItemInProgress')
  const secondCount = second.locator('.ClaudeTodoCount')
  const third = cards.nth(2)
  const thirdCompleted = third.locator('.ClaudeTodoItemCompleted')
  const thirdCount = third.locator('.ClaudeTodoCount')
  await expect(cards).toHaveCount(3)
  await expect(firstInProgress).toHaveText('Read math.js')
  await expect(firstPending).toHaveCount(2)
  await expect(firstCount).toHaveCount(0)
  await expect(secondCompleted).toHaveText('Read math.js')
  await expect(secondInProgress).toHaveText('Add multiply')
  await expect(secondCount).toHaveText('1 of 3 done')
  await expect(thirdCompleted).toHaveCount(3)
  await expect(thirdCount).toHaveText('3 of 3 done')
}
