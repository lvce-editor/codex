import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-filter'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const menu = Locator('.ClaudeMentionMenu')
  const items = Locator('.ClaudeMentionItem')
  const names = Locator('.ClaudeMentionItemName')
  const matches = Locator('.ClaudeMentionItemMatch')
  const firstName = names.nth(0)

  await focusPrompt(Command)
  await setPrompt(Command, 'Explain @mat')
  // The text after the @ filters the files, and the match is highlighted.
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(firstName).toHaveText('math.js')
  await expect(matches).toHaveText('mat')
}
