import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-enter-partial'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('usage', "Show session cost, plan usage, and what's contributing to your limits", '', '', ['cost', 'stats']),
      cliCommand('status', 'Show Claude Code status including version, model, account and tool statuses'),
    ],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const labels = Locator('.ClaudeSlashItemLabel')
  const first = labels.nth(0)
  const second = labels.nth(1)
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const statusPanel = Locator('.ClaudeStatusPanel')

  // /stat starts the name of the Status action, which replaces /status of the
  // CLI, and the alias "stats" of /usage. The name comes first and is
  // highlighted.
  await focusPrompt(Command)
  await setPrompt(Command, '/stat')
  await expect(menu).toBeVisible()
  await expect(first).toHaveText('Status')
  await expect(second).toHaveText('/usage (stats)')
  await expect(selected).toHaveText('Status')

  // Enter runs the highlighted Status action, whose name starts with the
  // query, instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(statusPanel).toBeVisible()
  await expect(outputs).toHaveCount(0)
}
