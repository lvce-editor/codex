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
  const fifth = labels.nth(4)
  const sixth = labels.nth(5)

  // /mo matches every command whose name has an m followed by an o, and the
  // actions whose label has them, such as Toggle fast mode. The commands come
  // first, best matches first.
  await focusPrompt(Command)
  await setPrompt(Command, '/mo')
  await expect(items).toHaveCount(7)
  await expect(first).toHaveText('/model')
  await expect(second).toHaveText('/morning')
  await expect(third).toHaveText('/remote-control')
  await expect(fourth).toHaveText('Switch model')
  await expect(fifth).toHaveText('Toggle fast mode')
  await expect(sixth).toHaveText('Modes')
  await expect(selected).toHaveText('/model')

  // The query matches in the middle of a name, ignoring case.
  await setPrompt(Command, '/PAC')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('/compact')
}
