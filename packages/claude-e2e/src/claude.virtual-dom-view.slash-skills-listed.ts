import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-skills-listed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('init', 'Initialize a new CLAUDE.md file with codebase documentation'),
      cliCommand('review-pr', 'Review a pull request of this repository', 'user'),
      cliCommand('morning', 'Render the morning brief', 'claude.ai sync'),
    ],
  })

  const items = Locator('.ClaudeSlashItem')
  const skill = Locator('[name="slash:cli:review-pr"]')
  const skillDescription = skill.locator('.ClaudeSlashItemDescription')
  const skillSource = skill.locator('.ClaudeSlashItemSource')
  const syncedSource = Locator('[name="slash:cli:morning"] .ClaudeSlashItemSource')
  const builtinSource = Locator('[name="slash:cli:init"] .ClaudeSlashItemSource')

  // A user skill shows where it comes from next to its description.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(items).toHaveCount(21)
  await expect(skillDescription).toHaveText('Review a pull request of this repository')
  await expect(skillSource).toHaveText('(user)')
  await expect(syncedSource).toHaveText('(claude.ai sync)')
  // Commands of the CLI itself have no source.
  await expect(builtinSource).toHaveCount(0)
}
