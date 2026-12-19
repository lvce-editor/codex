// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-pinned-hidden-after-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [{ activeForm: 'Read math.js', content: 'Read math.js', status: 'in_progress' }],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
    ],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  await submitPrompt(Command, 'Plan multiply')

  const status = Locator('.ClaudeRunStatus')
  const stop = Locator('.ClaudeStopButton')
  const send = Locator('.ClaudeSubmitButton')
  const transcriptCards = Locator('.ClaudeTodoCall')
  const pinned = Locator('.ClaudePinnedTodos')
  await expect(status).toHaveText('Failed')
  await expect(stop).toHaveCount(0)
  await expect(send).toBeVisible()
  await expect(transcriptCards).toHaveCount(1)
  await expect(pinned).toHaveCount(0)
}
