import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-action-model-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const slashMenu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const modelMenu = Locator('.ClaudeModelMenu')

  // The real focus of the prompt, which the keys need. With the reused test
  // page, the prompt can already have the focus, so the view also gets the
  // focus event.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)
  await typeKeys(Command, KeyBoard, Locator, '/switch')
  await expect(selected).toHaveText('Switch model')

  // Enter runs Switch model: the Model menu opens with the focus, so its keys
  // work right away.
  await KeyBoard.press('Enter')
  await expect(slashMenu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(modelMenu).toBeVisible()
  await expect(modelMenu).toBeFocused()

  // Escape closes the Model menu and returns the focus to the prompt.
  await KeyBoard.press('Escape')
  await expect(modelMenu).toHaveCount(0)
  await expect(input).toBeFocused()
  await typeKeys(Command, KeyBoard, Locator, 'h')
  await expect(input).toHaveValue('h')
}
