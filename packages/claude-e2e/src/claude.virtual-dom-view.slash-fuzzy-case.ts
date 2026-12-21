import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fuzzy-case'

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
  const firstLabel = Locator('.ClaudeSlashItem .ClaudeSlashItemLabel').nth(0)
  const firstMatch = Locator('.ClaudeSlashItemLabelMatch').nth(0)
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // A lowercase query gives the list and the highlights of an uppercase one.
  await focusPrompt(Command)
  await setPrompt(Command, '/mo')
  await expect(items).toHaveCount(7)
  await expect(firstLabel).toHaveText('/model')
  await expect(firstMatch).toHaveText('mo')

  await setPrompt(Command, '/MO')
  await expect(items).toHaveCount(7)
  await expect(firstLabel).toHaveText('/model')
  await expect(selected).toHaveText('/model')
  await expect(firstMatch).toHaveText('mo')
}
