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

export const name = 'claude.virtual-dom-view.todo-list-counter'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Updating the plan.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [
          { activeForm: 'Reading math.js', content: 'Read math.js', status: 'completed' },
          { activeForm: 'Adding multiply', content: 'Add multiply', status: 'in_progress' },
          { activeForm: 'Adding a test', content: 'Add a test', status: 'pending' },
        ],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('One item is done.', 'mock-message-2'),
      successResult('One item is done.'),
    ],
  })

  await submitPrompt(Command, 'Plan multiply')

  const card = Locator('.ClaudeTodoCall')
  const count = card.locator('.ClaudeTodoCount')
  await expect(card).toHaveCount(1)
  await expect(count).toHaveText('1 of 3 done')
}
