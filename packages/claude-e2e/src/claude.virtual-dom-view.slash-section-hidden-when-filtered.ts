import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-section-hidden-when-filtered'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '[model]'), cliCommand('compact', 'Free up context')],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const items = Locator('.ClaudeSlashItem')
  const sections = Locator('.ClaudeSlashSection')
  const separators = Locator('.ClaudeSlashSeparator')
  const labels = Locator('.ClaudeSlashItemLabel')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // While a query is typed, the matches are one list without section headers.
  await focusPrompt(Command)
  await setPrompt(Command, '/model')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(2)
  await expect(sections).toHaveCount(0)
  await expect(separators).toHaveCount(0)
  await expect(selected).toHaveText('/model')
  const secondLabel = labels.nth(1)
  await expect(secondLabel).toHaveText('Switch model')

  // The section of an exact match comes first, and its items are not split up.
  await setPrompt(Command, '/help')
  await expect(items).toHaveCount(2)
  await expect(sections).toHaveCount(0)
  await expect(selected).toHaveText('/help')
  await expect(secondLabel).toHaveText('View help docs')

  // A query that matches nothing shows No matching commands instead of empty sections.
  await setPrompt(Command, '/zzz')
  await expect(menu).toBeVisible()
  await expect(noMatch).toHaveText('No matching commands')
  await expect(sections).toHaveCount(0)
}
