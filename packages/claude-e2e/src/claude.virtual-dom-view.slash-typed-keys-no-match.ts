import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-typed-keys-no-match'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')

  // The real focus of the prompt, which the keys need. With the reused test
  // page, the prompt can already have the focus, so the view also gets the
  // focus event.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)

  await typeKeys(Command, KeyBoard, Locator, '/')
  await expect(menu).toBeVisible()
  await expect(input).toBeFocused()

  // Keys that match no command list no command, and every key still goes into
  // the prompt.
  await typeKeys(Command, KeyBoard, Locator, 'xyz', '/')
  await expect(input).toHaveValue('/xyz')
  await expect(noMatch).toHaveText('No matching commands')
  await expect(items).toHaveCount(0)
  await expect(input).toBeFocused()
}
