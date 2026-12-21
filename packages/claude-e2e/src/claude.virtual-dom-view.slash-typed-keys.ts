import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-typed-keys'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // The real focus of the prompt, which the keys need. With the reused test
  // page, the prompt can already have the focus, so the view also gets the
  // focus event.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)

  // The slash typed with a key opens the menu, and the prompt keeps the focus,
  // so the next keys go into the prompt.
  await typeKeys(Command, KeyBoard, Locator, '/')
  await expect(menu).toBeVisible()
  await expect(input).toBeFocused()

  // Each key filters the open menu while the prompt keeps the focus.
  await typeKeys(Command, KeyBoard, Locator, 'model', '/')
  await expect(input).toHaveValue('/model')
  await expect(selected).toHaveText('Switch model')
  await expect(input).toBeFocused()
}
