import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-sort-case-insensitive'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'package.json', 'README.md'],
  })
  const menu = Locator('.ClaudeMentionMenu')
  const items = Locator('.ClaudeMentionItem')
  const names = Locator('.ClaudeMentionItemName')
  const selected = Locator('.ClaudeMentionItemSelected')
  const firstName = names.nth(0)
  const secondName = names.nth(1)
  const thirdName = names.nth(2)

  // The files are listed in the order of VS Code, README.md first, and the
  // first row is selected with a focus ring.
  await focusPrompt(Command)
  await setPrompt(Command, '@')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(3)
  await expect(firstName).toHaveText('README.md')
  await expect(secondName).toHaveText('math.js')
  await expect(thirdName).toHaveText('package.json')
  await expect(selected).toHaveText('README.md')
  await expect(selected).toHaveCSS('outline-style', 'solid')
}
