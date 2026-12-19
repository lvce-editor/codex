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

export const name = 'claude.virtual-dom-view.todo-list-states'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [
          { activeForm: 'Reading math.js', content: 'Read math.js', status: 'completed' },
          { activeForm: 'Adding multiply', content: 'Add multiply', status: 'in_progress' },
          { activeForm: 'Adding a test', content: 'Add a test', status: 'pending' },
        ],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('The plan is ready.', 'mock-message-2'),
      successResult('The plan is ready.'),
    ],
  })

  await submitPrompt(Command, 'Plan multiply')

  const card = Locator('.ClaudeTodoCall')
  const title = card.locator('.ClaudeTodoTitle')
  const items = card.locator('.ClaudeTodoItem')
  const completed = card.locator('.ClaudeTodoItemCompleted')
  const inProgress = card.locator('.ClaudeTodoItemInProgress')
  const pending = card.locator('.ClaudeTodoItemPending')
  const result = card.locator('.ClaudeToolResult')
  const completedCheckbox = completed.locator('.ClaudeTodoCheckbox')
  const pendingCheckbox = pending.locator('.ClaudeTodoCheckbox')
  await expect(card).toHaveCount(1)
  await expect(title).toHaveText('Update todos')
  await expect(items).toHaveCount(3)
  await expect(completed).toHaveText('Read math.js')
  await expect(inProgress).toHaveText('Add multiply')
  await expect(pending).toHaveText('Add a test')
  await expect(completedCheckbox).toHaveAttribute('aria-checked', 'true')
  await expect(pendingCheckbox).toHaveAttribute('aria-checked', 'false')
  await expect(result).toHaveCount(0)
}
