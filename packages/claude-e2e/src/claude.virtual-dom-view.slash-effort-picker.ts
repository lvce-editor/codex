import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-effort-picker'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The Claude CLI lists its own /effort command, like the real CLI does.
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far'),
      cliCommand('effort', 'Set effort level for model usage', '', '[low|medium|high|max|auto]'),
    ],
  })

  const input = Locator('.ClaudeInput')
  const items = Locator('.ClaudeSlashItem')
  const slashMenu = Locator('.ClaudeSlashMenu')
  // The Effort row of the / menu shows the effort slider, see slash-model-effort.
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeModelEffortLabel')
  const cliCompact = Locator('[name="slash:cli:compact"]')
  const cliEffort = Locator('[name="slash:cli:effort"]')
  const modelMenu = Locator('.ClaudeModelMenu')
  const effortMenu = Locator('.ClaudeModelMenu[aria-activedescendant="ClaudeModelItem-effort-default"]')
  const highlightedEffort = Locator('.ClaudeModelEffortStepSelected')
  const userMessage = Locator('.ClaudeUserMessage')

  // The commands of the CLI are listed, but not its /effort command.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(cliCompact).toBeVisible()
  await expect(cliEffort).toHaveCount(0)

  // Typing /effort offers only the Effort action.
  await setPrompt(Command, '/effort')
  await expect(slashMenu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(cliEffort).toHaveCount(0)
  await expect(selected).toHaveText('Effort')

  // Selecting it opens the effort picker at the chosen effort level.
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(modelMenu).toBeVisible()
  await expect(effortMenu).toBeVisible()
  await expect(highlightedEffort).toHaveAttribute('aria-label', 'Default')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toHaveCount(0)

  // Sending /effort opens the effort picker too, instead of asking Claude.
  await focusPrompt(Command)
  await setPrompt(Command, '/effort')
  await clickButton(Command, 'submit')
  await expect(input).toHaveValue('')
  await expect(modelMenu).toBeVisible()
  await expect(effortMenu).toBeVisible()
  await expect(userMessage).toHaveCount(0)
}
