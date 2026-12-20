import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.send-after-unanswered-start'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': false,
  })
  // The start of the follow-up never answers, like a call on a lost connection
  // to the node process.
  await useMockDataAndShowClaude(Command, { startTimeoutMs: 1000, unansweredStarts: ['Follow-up'] })
  await submitPrompt(Command, 'First')

  const input = Locator('.ClaudeInput')
  const prompts = Locator('.ClaudeUserMessageText')
  const statuses = Locator('.ClaudeRunStatus')
  const stop = Locator('.ClaudeStopButton')
  const send = Locator('.ClaudeSendButton')
  const error = Locator('.ClaudeErrorMessage')
  const firstStatus = statuses.nth(0)
  await expect(firstStatus).toHaveText('')
  await expect(send).toBeVisible()

  // The prompt is set before it gets the focus: Lvce Editor keeps the text of
  // a focused field when a render changes only its value.
  await setPrompt(Command, 'Follow-up')
  await expect(input).toHaveValue('Follow-up')
  await focusPrompt(Command)
  await KeyBoard.press('Enter')
  await expect(stop).toBeVisible()

  // The view stops waiting: the prompt stays in the composer and Enter can
  // send it again.
  await expect(error).toHaveText('Claude did not respond. Press Enter to send the prompt again.')
  await expect(stop).toHaveCount(0)
  await expect(send).toBeVisible()
  await expect(input).toHaveValue('Follow-up')
  await expect(prompts).toHaveCount(1)

  await KeyBoard.press('Enter')
  await expect(prompts).toHaveCount(2)
  const secondPrompt = prompts.nth(1)
  const secondStatus = statuses.nth(1)
  await expect(secondPrompt).toHaveText('Follow-up')
  await expect(secondStatus).toHaveText('')
  await expect(input).toHaveValue('')
  await expect(error).toHaveCount(0)
  await expect(send).toBeVisible()
}
