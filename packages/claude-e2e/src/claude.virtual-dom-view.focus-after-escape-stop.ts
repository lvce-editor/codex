// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-after-escape-stop'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The turn pins its todo list above the prompt and does not end.
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [{ activeForm: 'Read math.js', content: 'Read math.js', status: 'in_progress' }],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
    ],
    hang: true,
  })
  const input = Locator('.ClaudeInput')
  const status = Locator('.ClaudeRunStatus')
  const pinned = Locator('.ClaudePinnedTodos')
  const send = Locator('.ClaudeSubmitButton')

  // A real focus of the prompt, like a click into it.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await setPrompt(Command, 'Long task')
  await KeyBoard.press('Enter')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(pinned).toHaveCount(1)
  await expect(input).toBeFocused()

  // Escape stops Claude, and the prompt keeps the focus for the next prompt.
  await KeyBoard.press('Escape')
  await expect(status).toHaveText('Stopped')
  await expect(pinned).toHaveCount(0)
  await expect(send).toBeVisible()
  await expect(input).toBeFocused()
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Long task')
}
