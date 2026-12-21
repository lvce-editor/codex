import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-alias-cost'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('usage', "Show session cost, plan usage, and what's contributing to your limits", '', '', ['cost', 'stats']),
      cliCommand('doctor', 'Find unused skills versus their context cost', '', '', ['checkup']),
      cliCommand('skill-doctor', 'Audit the context cost of skills', 'user'),
    ],
    usageText: 'You are currently using your subscription to power your Claude Code usage',
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const labels = Locator('.ClaudeSlashItemLabel')
  const first = labels.nth(0)
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const panel = Locator('.ClaudeUsagePanel')
  const title = Locator('.ClaudeUsagePanelTitle')
  const userMessage = Locator('.ClaudeUserMessage')

  // /cost is an alias of /usage: the menu lists it first with the alias,
  // before the commands that only mention "cost" in their description.
  await focusPrompt(Command)
  await setPrompt(Command, '/cost')
  await expect(menu).toBeVisible()
  await expect(first).toHaveText('/usage (cost)')
  await expect(selected).toHaveText('/usage (cost)')

  // Enter runs /usage, which opens the Account & Usage panel, not a command
  // that only matches with its description, such as /skill-doctor.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(panel).toBeVisible()
  await expect(title).toHaveText('Account & Usage')
  await expect(input).toHaveValue('')
  await expect(userMessage).toHaveCount(0)
}
