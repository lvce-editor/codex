// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-pinned-updates'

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
    ],
    hang: true,
  })

  await submitPrompt(Command, 'Plan multiply')

  // The pinned list shows the latest TodoWrite only, and there is one of them.
  const pinned = Locator('.ClaudePinnedTodos')
  const completed = pinned.locator('.ClaudeTodoItemCompleted')
  const inProgress = pinned.locator('.ClaudeTodoItemInProgress')
  const pending = pinned.locator('.ClaudeTodoItemPending')
  const count = pinned.locator('.ClaudePinnedTodosCount')
  const transcriptCards = Locator('.ClaudeTodoCall')
  await expect(pinned).toHaveCount(1)
  await expect(completed).toHaveText('Read math.js')
  await expect(inProgress).toHaveText('Add multiply')
  await expect(pending).toHaveText('Add a test')
  await expect(count).toHaveText('1 of 3 done')
  // The transcript keeps both checklist cards.
  await expect(transcriptCards).toHaveCount(2)

  const status = Locator('.ClaudeRunStatus')
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
