import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fuzzy-match'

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
  const first = Locator('.ClaudeSlashItem').nth(0)
  const firstLabel = Locator('.ClaudeSlashItem .ClaudeSlashItemLabel').nth(0)
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const modelMatches = Locator('[name="slash:cli:model"] .ClaudeSlashItemLabelMatch')

  // /mo lists the best matches first: the names of the commands, then the
  // labels of the actions. The letters that match are shown in bold.
  await focusPrompt(Command)
  await setPrompt(Command, '/mo')
  await expect(first).toHaveAttribute('name', 'slash:cli:model')
  await expect(firstLabel).toHaveText('/model')
  await expect(selected).toHaveText('/model')
  await expect(modelMatches).toHaveCount(1)
  await expect(modelMatches).toHaveText('mo')
  await expect(modelMatches).toHaveCSS('font-weight', '700')
  await expect(items).toHaveCount(7)
}
