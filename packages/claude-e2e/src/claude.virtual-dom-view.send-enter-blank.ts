import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-enter-blank'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': false,
  })
  try {
    await useMockDataAndShowClaude(Command)

    const input = Locator('.ClaudeInput')
    const error = Locator('.ClaudeComposer .ClaudeErrorMessage')
    const entries = Locator('.ClaudeEntry')
    await focusPrompt(Command)

    // Enter in the empty composer, and with only spaces, starts no run and
    // shows no error.
    await KeyBoard.press('Enter')
    await setPrompt(Command, ' '.repeat(3))
    await KeyBoard.press('Enter')
    await expect(error).toHaveCount(0)
    await expect(entries).toHaveCount(0)

    // Control: with text, the same key sends the prompt, so the key is wired.
    const userMessage = Locator('.ClaudeUserMessageText')
    await setPrompt(Command, 'Hello')
    await KeyBoard.press('Enter')
    await expect(userMessage).toHaveText('Hello')
    await expect(input).toHaveValue('')
  } finally {
    await Settings.update({
      'claude.useCtrlEnterToSend': false,
    })
  }
}
