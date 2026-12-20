import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-enter-key'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.useCtrlEnterToSend': false,
  })
  try {
    // The first answer takes long enough to queue another prompt meanwhile.
    // The queued prompt is answered right away, because a timer of 300ms can
    // fire much later on the macOS runners.
    await useMockDataAndShowClaude(Command, { delayMs: 300, turns: [{ delayMs: 0, prompt: 'Second' }] })
    await submitPrompt(Command, 'First')

    const input = Locator('.ClaudeInput')
    await focusPrompt(Command)
    await expect(input).toHaveAttribute('placeholder', 'Queue another message…')

    // With enterSends, Enter queues the prompt while Claude works.
    await setPrompt(Command, 'Second')
    await KeyBoard.press('Enter')
    const queuedText = Locator('.ClaudeQueuedMessage .ClaudeQueuedText')
    await expect(queuedText).toHaveText('Second')
    await expect(input).toHaveValue('')
    const prompts = Locator('.ClaudeUserMessageText')
    const firstStatus = Locator('.ClaudeRunStatus').nth(0)
    const secondStatus = Locator('.ClaudeRunStatus').nth(1)
    await expect(prompts).toHaveCount(1)
    // The queued prompt is sent after the first answer. Each expectation waits
    // for one answer only, because slow machines take longer than the delay.
    await expect(firstStatus).toHaveText('')
    await expect(prompts).toHaveCount(2)
    await expect(secondStatus).toHaveText('')
  } finally {
    await Settings.update({
      'claude.useCtrlEnterToSend': false,
    })
  }
}
