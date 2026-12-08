import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.empty'

export const test: Test = async ({ Command, expect, Locator, Main }) => {
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command)

  const emptyTitle = Locator('.ClaudeEmptyTitle', {
    hasText: 'Ask Claude Code',
  })
  const prompt = Locator('textarea[name="prompt"]')
  const send = Locator('.ClaudeSubmitButton')
  await expect(emptyTitle).toBeVisible()
  await expect(prompt).toBeVisible()
  await expect(send).toHaveText('Send')
}
