// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-pinned-collapse'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [
          { activeForm: 'Read math.js', content: 'Read math.js', status: 'completed' },
          { activeForm: 'Add multiply', content: 'Add multiply', status: 'in_progress' },
          { activeForm: 'Add a test', content: 'Add a test', status: 'pending' },
        ],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
    ],
    hang: true,
  })

  await submitPrompt(Command, 'Plan multiply')

  const pinned = Locator('.ClaudePinnedTodos')
  const header = pinned.locator('.ClaudePinnedTodosHeader')
  const pinnedItems = pinned.locator('.ClaudeTodoItem')
  const transcriptItems = Locator('.ClaudeTodoCall .ClaudeTodoItem')
  await expect(pinnedItems).toHaveCount(3)

  // Collapsing hides the pinned items only; the transcript card keeps its items.
  await clickButton(Command, 'togglePinnedTodos')
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(pinned).toHaveClass('ClaudePinnedTodosCollapsed')
  await expect(pinnedItems).toHaveCount(0)
  await expect(transcriptItems).toHaveCount(3)

  // Expanding shows them again.
  await clickButton(Command, 'togglePinnedTodos')
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(pinnedItems).toHaveCount(3)

  const status = Locator('.ClaudeRunStatus')
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
