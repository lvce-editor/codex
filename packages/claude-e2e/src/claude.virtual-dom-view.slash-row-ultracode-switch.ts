// cspell:ignore ultracode

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-row-ultracode-switch'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const slashRow = Locator('#ClaudeSlashItem-ultracode')
  const slashSwitchOn = Locator('#ClaudeSlashItem-ultracode .ClaudeModelSwitchOn')
  const slashDescription = Locator('#ClaudeSlashItem-ultracode .ClaudeSlashItemDescription')
  const modelMenu = Locator('.ClaudeModelMenu')
  const modelMenuRow = Locator('#ClaudeModelItem-ultracode-on')

  // Like in the Claude Code VS Code extension, the Ultracode row of the Model
  // section has a switch, off at first.
  await focusPrompt(Command)
  await setPrompt(Command, '/ultra')
  await expect(selected).toHaveText('Ultracode')
  await expect(slashDescription).toHaveText('Run workflows')
  await expect(slashRow).toHaveAttribute('aria-checked', 'false')
  await expect(slashSwitchOn).toHaveCount(0)

  // Enter toggles the switch on, and the Model menu shows the same state.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenuRow).toHaveAttribute('aria-checked', 'true')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toHaveCount(0)

  // The / menu shows the switch on.
  await setPrompt(Command, '/')
  await expect(slashRow).toHaveAttribute('aria-checked', 'true')
  await expect(slashSwitchOn).toHaveCount(1)

  // A click toggles it off again, also for the Model menu.
  await clickButton(Command, 'slash:ultracode')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenuRow).toHaveAttribute('aria-checked', 'false')

  // A switch toggled in the Model menu shows in the / menu too.
  await clickButton(Command, 'modelChoice:ultracode:on')
  await expect(modelMenu).toHaveCount(0)
  await focusPrompt(Command)
  await setPrompt(Command, '/ultracode')
  await expect(slashRow).toHaveAttribute('aria-checked', 'true')
  await expect(slashSwitchOn).toHaveCount(1)

  // Turning it off again, so the next tests start without it.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenuRow).toHaveAttribute('aria-checked', 'false')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toHaveCount(0)
}
