import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.stop-unanswered-start'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': false,
  })
  // The start of the follow-up never answers, like a call on a lost connection
  // to the node process.
  await useMockDataAndShowClaude(Command, { unansweredStarts: ['Follow-up'] })
  await submitPrompt(Command, 'First')

  const input = Locator('.ClaudeInput')
  const prompts = Locator('.ClaudeUserMessageText')
  const statuses = Locator('.ClaudeRunStatus')
  const queued = Locator('.ClaudeQueuedMessage')
  const stop = Locator('.ClaudeStopButton')
  const send = Locator('.ClaudeSendButton')
  const firstStatus = statuses.nth(0)
  await expect(firstStatus).toHaveText('')

  // The prompt is set before it gets the focus: Lvce Editor keeps the text of
  // a focused field when a render changes only its value.
  await setPrompt(Command, 'Follow-up')
  await expect(input).toHaveValue('Follow-up')
  await focusPrompt(Command)
  await KeyBoard.press('Enter')
  await expect(stop).toBeVisible()

  // Sending again does not queue the prompt that is being sent a second time.
  // The command is awaited, so that it is handled before Stop.
  await Command.executeExtensionCommand('claude.submit')

  // Stop cancels the start; the prompt stays in the composer.
  await Command.executeExtensionCommand('claude.stop')
  await expect(stop).toHaveCount(0)
  await expect(send).toBeVisible()
  await expect(queued).toHaveCount(0)
  await expect(input).toHaveValue('Follow-up')
  await expect(prompts).toHaveCount(1)

  await KeyBoard.press('Enter')
  await expect(prompts).toHaveCount(2)
  const secondPrompt = prompts.nth(1)
  const secondStatus = statuses.nth(1)
  await expect(secondPrompt).toHaveText('Follow-up')
  await expect(secondStatus).toHaveText('')
  await expect(queued).toHaveCount(0)
  await expect(input).toHaveValue('')
}
