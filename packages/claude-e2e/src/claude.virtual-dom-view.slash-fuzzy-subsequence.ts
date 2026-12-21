import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fuzzy-subsequence'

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
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const remoteControl = Locator('[name="slash:cli:remote-control"]')
  const remoteControlLabel = remoteControl.locator('.ClaudeSlashItemLabel')
  const remoteControlMatches = remoteControl.locator('.ClaudeSlashItemLabelMatch')
  const firstMatch = remoteControlMatches.nth(0)
  const secondMatch = remoteControlMatches.nth(1)
  const thirdMatch = remoteControlMatches.nth(2)
  const compactLabel = Locator('[name="slash:cli:compact"] .ClaudeSlashItemLabel')

  // The characters of the query only have to appear in order in the name.
  await focusPrompt(Command)
  await setPrompt(Command, '/rmc')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('/remote-control')
  await expect(remoteControlLabel).toHaveText('/remote-control')
  await expect(remoteControlMatches).toHaveCount(3)
  await expect(firstMatch).toHaveText('r')
  await expect(secondMatch).toHaveText('m')
  await expect(thirdMatch).toHaveText('c')

  // Only the first letters of a name are needed: /cm lists /compact first.
  await setPrompt(Command, '/cm')
  await expect(selected).toHaveText('/compact')
  await expect(compactLabel).toHaveText('/compact')
}
