import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-no-match'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')
  const empty = Locator('.ClaudeMentionEmpty')
  const items = Locator('.ClaudeMentionItem')
  const userMessages = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, '@zzz')
  await expect(menu).toBeVisible()
  await expect(empty).toHaveText('No files found')
  await expect(items).toHaveCount(0)

  // Enter does not send the prompt while no file matches.
  await KeyBoard.press('Enter')
  await expect(prompt).toHaveValue('@zzz')
  await expect(userMessages).toHaveCount(0)
}
