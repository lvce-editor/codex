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

export const name = 'claude.virtual-dom-view.todo-pinned-hidden-after'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [{ activeForm: 'Read math.js', content: 'Read math.js', status: 'completed' }],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('The plan is complete.', 'mock-message-2'),
      successResult('The plan is complete.'),
    ],
  })

  await submitPrompt(Command, 'Plan multiply')

  // The turn is over once the stop button is gone and the send button is back.
  const stop = Locator('.ClaudeStopButton')
  const send = Locator('.ClaudeSubmitButton')
  const transcriptCards = Locator('.ClaudeTodoCall')
  const pinned = Locator('.ClaudePinnedTodos')
  await expect(stop).toHaveCount(0)
  await expect(send).toBeVisible()
  await expect(transcriptCards).toHaveCount(1)
  await expect(pinned).toHaveCount(0)
}
