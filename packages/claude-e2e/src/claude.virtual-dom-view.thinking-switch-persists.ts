import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-switch-persists'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const row = Locator('#ClaudeSlashItem-thinking')
  const switchOn = Locator('#ClaudeSlashItem-thinking .ClaudeModelSwitchOn')
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const output = Locator('.ClaudeAssistantText')

  // Thinking is turned off in the first chat.
  await focusPrompt(Command)
  await setPrompt(Command, '/thinking')
  await expect(row).toHaveAttribute('aria-checked', 'true')
  await clickButton(Command, 'slash:thinking')
  await expect(menu).toHaveCount(0)
  await submitPrompt(Command, 'First chat.')
  await expect(output).toHaveText('Thinking: disabled. Mock Claude received: First chat.')

  // A new chat keeps the switch off.
  await Command.executeExtensionCommand('claude.newChat')
  await expect(emptyTitle).toBeVisible()
  await focusPrompt(Command)
  await setPrompt(Command, '/thinking')
  await expect(row).toHaveAttribute('aria-checked', 'false')
  await expect(switchOn).toHaveCount(0)
  await setPrompt(Command, '')
  await expect(menu).toHaveCount(0)

  // Its first request still has thinking off.
  await submitPrompt(Command, 'Second chat.')
  await expect(output).toHaveText('Thinking: disabled. Mock Claude received: Second chat.')

  // Turning it on again, so the next tests start with thinking on.
  await focusPrompt(Command)
  await setPrompt(Command, '/thinking')
  await clickButton(Command, 'slash:thinking')
  await expect(menu).toHaveCount(0)
  await setPrompt(Command, '/thinking')
  await expect(row).toHaveAttribute('aria-checked', 'true')
  await expect(switchOn).toHaveCount(1)
  await setPrompt(Command, '')
  await expect(menu).toHaveCount(0)
}
