import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-duplicate-names'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      // The Clear session and Usage actions of the extension replace these.
      cliCommand('clear', 'Start a new session with empty context'),
      cliCommand('usage', 'Show session cost, plan usage, and what is contributing to your limits'),
      // A skill and a custom command with the same name.
      cliCommand('review', 'Review a pull request', 'user'),
      cliCommand('review', 'Review the current file', 'project'),
    ],
  })

  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const review = Locator('[name="slash:cli:review"]')
  const reviewDescription = review.locator('.ClaudeSlashItemDescription')

  await focusPrompt(Command)
  await setPrompt(Command, '/')
  // The 17 actions and /review.
  await expect(items).toHaveCount(24)

  // Each command is shown once.
  await setPrompt(Command, '/clear')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Clear session')
  // The Context window action matches /usage too, after Account and usage.
  await setPrompt(Command, '/usage')
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveText('Account and usage')
  await setPrompt(Command, '/review')
  await expect(items).toHaveCount(1)
  await expect(review).toHaveCount(1)
  await expect(reviewDescription).toHaveText('Review a pull request')
}
