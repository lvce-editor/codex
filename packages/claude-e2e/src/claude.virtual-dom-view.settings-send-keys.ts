import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.settings-send-keys'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': false,
  })
  try {
    await useMockDataAndShowClaude(Command, { resultText: 'Done here' })
    const input = Locator('.ClaudeInput')
    const prompts = Locator('.ClaudeUserMessageText')
    const statuses = Locator('.ClaudeRunStatus')
    const firstStatus = statuses.nth(0)
    const secondStatus = statuses.nth(1)
    const secondPrompt = prompts.nth(1)

    // Like the Claude Code VS Code extension, Enter sends the prompt.
    await focusPrompt(Command)
    await setPrompt(Command, 'First question')
    await KeyBoard.press('Enter')
    await expect(statuses).toHaveCount(1)
    await expect(firstStatus).toHaveText('')
    await expect(input).toHaveValue('')

    // With claude.useCtrlEnterToSend, Enter does not send, Ctrl+Enter does.
    await Settings.update({
      'claude.useCtrlEnterToSend': true,
    })
    await focusPrompt(Command)
    await setPrompt(Command, 'Not sent')
    await KeyBoard.press('Enter')
    await expect(input).toHaveValue('Not sent')
    // Had Enter sent the prompt above, it would be the second prompt.
    await setPrompt(Command, 'Second question')
    // setPrompt is asynchronous: wait until the prompt has the new text, so that
    // Control+Enter sends it and not the previous text.
    await expect(input).toHaveValue('Second question')
    await KeyBoard.press('Control+Enter')
    await expect(secondStatus).toHaveText('')
    await expect(statuses).toHaveCount(2)
    await expect(secondPrompt).toHaveText('Second question')
    await expect(input).toHaveValue('')
  } finally {
    await Settings.update({
      'claude.useCtrlEnterToSend': false,
    })
  }
}
