import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-filter-substring'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far'),
      cliCommand('remote-control', 'View and control this session from claude.ai/code'),
      cliCommand('model', 'Set the AI model for Claude Code', '', '<model>'),
      cliCommand('morning', 'Render the morning brief', 'claude.ai sync'),
    ],
  })

  const items = Locator('.ClaudeSlashItem')
  const labels = Locator('.ClaudeSlashItemLabel')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const first = labels.nth(0)
  const second = labels.nth(1)
  const third = labels.nth(2)
  const fourth = labels.nth(3)

  // /mo matches the Modes action and every command whose name contains "mo".
  // Names that start with the query come first.
  await focusPrompt(Command)
  await setPrompt(Command, '/mo')
  await expect(items).toHaveCount(4)
  await expect(first).toHaveText('Modes')
  await expect(second).toHaveText('/model')
  await expect(third).toHaveText('/morning')
  await expect(fourth).toHaveText('/remote-control')
  await expect(selected).toHaveText('Modes')

  // The query matches in the middle of a name, ignoring case.
  await setPrompt(Command, '/PAC')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('/compact')
}
