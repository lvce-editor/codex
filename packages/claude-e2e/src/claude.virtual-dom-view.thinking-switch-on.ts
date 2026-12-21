import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-switch-on'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const row = Locator('#ClaudeSlashItem-thinking')
  const switchOn = Locator('#ClaudeSlashItem-thinking .ClaudeModelSwitchOn')
  const description = Locator('#ClaudeSlashItem-thinking .ClaudeSlashItemDescription')
  const answers = Locator('.ClaudeAssistantText')
  const firstAnswer = answers.nth(0)
  const secondAnswer = answers.nth(1)

  // Like in the Claude Code VS Code extension, the Model section of the / menu
  // has a Thinking switch, on at first.
  await focusPrompt(Command)
  await setPrompt(Command, '/think')
  await expect(selected).toHaveText('Thinking')
  await expect(description).toHaveText('Toggle extended thinking mode')
  await expect(row).toHaveAttribute('aria-checked', 'true')
  await expect(switchOn).toHaveCount(1)

  // Turning it off closes the menu, and the next request turns thinking off.
  await clickButton(Command, 'slash:thinking')
  await expect(menu).toHaveCount(0)
  await submitPrompt(Command, 'Say hello.')
  await expect(firstAnswer).toHaveText('Thinking: disabled. Mock Claude received: Say hello.')

  // The / menu shows the switch off.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(row).toHaveAttribute('aria-checked', 'false')
  await expect(switchOn).toHaveCount(0)

  // Turning it on again shows the switch on, and the next request has thinking
  // on: the CLI starts again without the option that turns it off.
  await clickButton(Command, 'slash:thinking')
  await expect(menu).toHaveCount(0)
  await setPrompt(Command, '/thinking')
  await expect(row).toHaveAttribute('aria-checked', 'true')
  await expect(switchOn).toHaveCount(1)
  await submitPrompt(Command, 'Say hello again.')
  await expect(answers).toHaveCount(2)
  await expect(secondAnswer).toHaveText('[resumed mock-session-1] Mock Claude received: Say hello again.')
}
