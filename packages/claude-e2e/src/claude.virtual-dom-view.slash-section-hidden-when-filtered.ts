import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-section-hidden-when-filtered'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '[model]'), cliCommand('compact', 'Free up context')],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const sections = Locator('.ClaudeSlashSection')
  const firstSection = sections.nth(0)
  const secondSection = sections.nth(1)
  const separators = Locator('.ClaudeSlashSeparator')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // Only the sections with matching items are shown.
  await focusPrompt(Command)
  await setPrompt(Command, '/model')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(2)
  await expect(sections).toHaveCount(2)
  await expect(firstSection).toHaveText('Model')
  await expect(secondSection).toHaveText('Slash commands')
  await expect(separators).toHaveCount(1)
  await expect(selected).toHaveText('Switch model')

  // The section of an exact match comes first and each section is shown once.
  await setPrompt(Command, '/help')
  await expect(items).toHaveCount(2)
  await expect(sections).toHaveCount(2)
  await expect(firstSection).toHaveText('Slash commands')
  await expect(secondSection).toHaveText('Support')
  await expect(selected).toHaveText('/help')

  // A query that matches nothing closes the menu instead of showing empty sections.
  await setPrompt(Command, '/zzz')
  await expect(menu).toHaveCount(0)
  await expect(sections).toHaveCount(0)
}
