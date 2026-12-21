import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-sections-separator'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {})

  const menu = Locator('.ClaudeSlashMenu')
  const sections = Locator('.ClaudeSlashSection')
  const separators = Locator('.ClaudeSlashMenu > .ClaudeSlashSeparator')
  const separatorBeforeSession = Locator('.ClaudeSlashItem + .ClaudeSlashSeparator + .ClaudeSlashSection').nth(0)
  const leadingSeparator = Locator('.ClaudeSlashMenu > .ClaudeSlashSeparator:first-child')

  // A line separates two sections, like in the Claude Code VS Code extension.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(sections).toHaveCount(7)
  await expect(separators).toHaveCount(6)
  await expect(separatorBeforeSession).toHaveText('Session')
  await expect(leadingSeparator).toHaveCount(0)

  // While a query is typed, the menu is one list: no section headers and no separators.
  await setPrompt(Command, '/rewind')
  await expect(sections).toHaveCount(0)
  await expect(separators).toHaveCount(0)
}
