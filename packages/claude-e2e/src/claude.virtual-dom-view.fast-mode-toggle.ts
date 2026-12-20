import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.fast-mode-toggle'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const fastModeItem = Locator('#ClaudeSlashItem-fastMode')
  const fastModeSwitchOn = Locator('#ClaudeSlashItem-fastMode .ClaudeModelSwitchOn')
  const info = Locator('.ClaudeInfoMessage')
  const error = Locator('.ClaudeErrorMessage')
  const outputs = Locator('.ClaudeAssistantText')

  // Toggle fast mode is an action of the Model section, and starts off.
  await focusPrompt(Command)
  await setPrompt(Command, '/fast')
  await expect(selected).toHaveText('Toggle fast mode')
  await expect(fastModeItem).toHaveAttribute('aria-checked', 'false')
  await expect(fastModeSwitchOn).toHaveCount(0)

  // Running /fast turns fast mode on instead of sending /fast to Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(info).toHaveText('Fast mode is on.')
  await expect(outputs).toHaveCount(0)

  // The menu shows that fast mode is on.
  await setPrompt(Command, '/fast')
  await expect(fastModeItem).toHaveAttribute('aria-checked', 'true')
  await expect(fastModeSwitchOn).toHaveCount(1)
  await setPrompt(Command, '')

  // A prompt in fast mode is answered without a notice, since the model has
  // fast mode.
  await submitPrompt(Command, 'Say hello')
  await expect(outputs).toHaveText('Mock Claude received: Say hello')
  await expect(info).toHaveCount(0)
  await expect(error).toHaveCount(0)

  // Sending /fast as a prompt toggles it off again, so the next tests start
  // without it.
  await submitPrompt(Command, '/fast')
  await expect(info).toHaveText('Fast mode is off.')
  await expect(outputs).toHaveCount(1)
  await setPrompt(Command, '/fast')
  await expect(fastModeItem).toHaveAttribute('aria-checked', 'false')
  await setPrompt(Command, '')
}
