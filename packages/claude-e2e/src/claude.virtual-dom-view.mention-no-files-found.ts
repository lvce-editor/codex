import type { Test } from '@lvce-editor/test-with-playwright'
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-no-files-found'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'package.json', 'README.md'],
  })
  const menu = Locator('.ClaudeMentionMenu')
  const empty = Locator('.ClaudeMentionEmpty')
  const items = Locator('.ClaudeMentionItem')

  await focusPrompt(Command)
  await setPrompt(Command, '@zzz')
  await expect(menu).toBeVisible()
  await expect(empty).toHaveText('No files found')
  await expect(items).toHaveCount(0)
}
