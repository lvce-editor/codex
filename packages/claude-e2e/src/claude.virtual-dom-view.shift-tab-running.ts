import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-running'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 300 })
  const button = Locator('.ClaudePermissionButton')
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  const secondStatus = statuses.nth(1)
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  try {
    await submitPrompt(Command, 'First')
    await expect(firstStatus).toHaveClass('ClaudeRunStatusRunning')

    // While Claude works, Shift+Tab switches the mode for the next prompt.
    await focusPrompt(Command)
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Manual')

    // The running turn finishes as it started.
    await expect(firstStatus).toHaveText('')
    await expect(firstOutput).toHaveText('Mock Claude received: First')
    await expect(button).toHaveText('Manual')

    // The next prompt runs in the new mode. The CLI process of the session was
    // started with the old mode, so the session continues in a new process
    // instead of answering as its second prompt.
    await submitPrompt(Command, 'Second')
    await expect(secondStatus).toHaveText('')
    await expect(secondOutput).toHaveText('[resumed mock-session-1] Mock Claude received: Second')
  } finally {
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
