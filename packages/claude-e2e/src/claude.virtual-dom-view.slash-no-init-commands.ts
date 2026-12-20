import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-no-init-commands'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The CLI lists no commands.
  await useMockDataAndShowClaude(Command, {})

  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const sections = Locator('.ClaudeSlashSection')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const errors = Locator('.ClaudeErrorMessage')

  // The menu shows only the actions of the extension.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(15)
  await expect(sections).toHaveCount(7)
  await expect(selected).toHaveText('Attach file')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // A CLI that cannot list its commands shows the actions too, without an error.
  await useMockDataAndShowClaude(Command, { commandsError: 'Not logged in' })
  await focusPrompt(Command)
  await setPrompt(Command, '/usa')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('Account and usage')
  await setPrompt(Command, '/')
  await expect(items).toHaveCount(15)
  await expect(errors).toHaveCount(0)
}
