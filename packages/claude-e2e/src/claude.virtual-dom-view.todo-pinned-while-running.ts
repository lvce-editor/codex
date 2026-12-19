// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-pinned-while-running'

const todos = (statuses: readonly string[]): Readonly<Record<string, unknown>> => ({
  todos: ['Read math.js', 'Add multiply', 'Add a test'].map((content, index) => ({ activeForm: content, content, status: statuses[index] })),
})

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', todos(['in_progress', 'pending', 'pending'])),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
    ],
    hang: true,
  })

  await submitPrompt(Command, 'Plan multiply')

  const pinned = Locator('.ClaudePinnedTodos')
  const header = pinned.locator('.ClaudePinnedTodosHeader')
  const inProgress = pinned.locator('.ClaudeTodoItemInProgress')
  const pending = pinned.locator('.ClaudeTodoItemPending')
  const count = pinned.locator('.ClaudePinnedTodosCount')
  await expect(pinned).toHaveCount(1)
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(inProgress).toHaveText('Read math.js')
  await expect(pending).toHaveCount(2)
  await expect(count).toHaveCount(0)

  const status = Locator('.ClaudeRunStatus')
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
