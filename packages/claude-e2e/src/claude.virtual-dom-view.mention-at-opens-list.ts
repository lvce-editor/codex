import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-at-opens-list'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const menu = Locator('.ClaudeMentionMenu')
  const items = Locator('.ClaudeMentionItem')
  const names = Locator('.ClaudeMentionItemName')
  const firstName = names.nth(0)
  const secondName = names.nth(1)
  const selected = Locator('.ClaudeMentionItemSelected .ClaudeMentionItemName')

  // Typing @ at the start of a word lists the workspace files.
  await focusPrompt(Command)
  await setPrompt(Command, '@')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(2)
  await expect(firstName).toHaveText('README.md')
  await expect(secondName).toHaveText('math.js')
  await expect(selected).toHaveText('README.md')
}
