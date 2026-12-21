import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.alt-enter-ctrl-enter-mode'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': true,
  })
  try {
    await useMockDataAndShowClaude(Command, { resultText: 'Done here' })
    const input = Locator('.ClaudeInput')
    const prompts = Locator('.ClaudeUserMessageText')
    const firstPrompt = prompts.nth(0)
    const statuses = Locator('.ClaudeRunStatus')

    // With claude.useCtrlEnterToSend, Alt+Enter still inserts a line break.
    await focusPrompt(Command)
    await setPrompt(Command, 'first')
    await expect(input).toHaveValue('first')
    await KeyBoard.press('Alt+Enter')
    await expect(input).toHaveValue('first\n')

    // Ctrl+Enter sends the prompt with its line break. Had Alt+Enter sent the
    // prompt, "first" would be the first prompt of the chat.
    await setPrompt(Command, 'first\nsecond')
    await expect(input).toHaveValue('first\nsecond')
    await KeyBoard.press('Control+Enter')
    await expect(statuses).toHaveCount(1)
    await expect(firstPrompt).toHaveText('first\nsecond')
    await expect(prompts).toHaveCount(1)
    await expect(input).toHaveValue('')
  } finally {
    await Settings.update({
      'claude.useCtrlEnterToSend': false,
    })
  }
}
