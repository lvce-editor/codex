import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-cli-commands-listed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far', '', '<optional custom summarization instructions>'),
      cliCommand('init', 'Initialize a new CLAUDE.md file with codebase documentation'),
      cliCommand('review', 'Review a pull request'),
    ],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const sections = Locator('.ClaudeSlashSection')
  const lastSection = sections.nth(7)
  const compact = Locator('[name="slash:cli:compact"]')
  const compactLabel = compact.locator('.ClaudeSlashItemLabel')
  const compactDescription = compact.locator('.ClaudeSlashItemDescription')
  const review = Locator('[name="slash:cli:review"]')
  const reviewDescription = review.locator('.ClaudeSlashItemDescription')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // The commands that the CLI lists follow the actions of the extension.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(25)
  await expect(sections).toHaveCount(8)
  await expect(lastSection).toHaveText('Slash commands')
  await expect(compactLabel).toHaveText('/compact')
  await expect(compactDescription).toHaveText('Free up context by summarizing the conversation so far')
  await expect(reviewDescription).toHaveText('Review a pull request')

  // Typing filters the commands of the CLI too, and the command comes first.
  await setPrompt(Command, '/ini')
  await expect(items).toHaveCount(3)
  await expect(selected).toHaveText('/init')
}
