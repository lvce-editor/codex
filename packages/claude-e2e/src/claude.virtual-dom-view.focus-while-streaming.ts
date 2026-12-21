// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, successResult, textEvents, toolResultEvent, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-while-streaming'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The answer streams slowly. Its todo list is pinned above the prompt while
  // Claude works, and hidden when the turn ends.
  await useMockDataAndShowClaude(Command, {
    delayMs: 150,
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', {
        todos: [{ activeForm: 'Read math.js', content: 'Read math.js', status: 'in_progress' }],
      }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('One two three four five.', 'mock-message-2'),
      successResult('One two three four five.'),
    ],
  })
  const input = Locator('.ClaudeInput')
  const output = Locator('.ClaudeAssistantText').nth(1)
  const status = Locator('.ClaudeRunStatus')
  const pinned = Locator('.ClaudePinnedTodos')

  // A real focus of the prompt, like a click into it.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await setPrompt(Command, 'Plan and count')
  await KeyBoard.press('Enter')
  await expect(input).toHaveAttribute('placeholder', 'Queue another message…')
  await expect(pinned).toHaveCount(1)
  await expect(input).toBeFocused()

  // Text typed while the answer streams stays in the prompt, with the caret
  // at its end, and the prompt keeps the focus when the answer ends.
  await setPrompt(Command, 'next')
  await expect(input).toHaveValue('next')
  await expect(input).toBeFocused()
  await expect(output).toHaveText('One two three four five.')
  await expect(status).toHaveText('')
  await expect(pinned).toHaveCount(0)
  await expect(input).toHaveAttribute('placeholder', 'Ask Claude to do something…')
  await expect(input).toHaveValue('next')
  await expect(input).toHaveJSProperty('selectionStart', 4)
  await expect(input).toBeFocused()
}
