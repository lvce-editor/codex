import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-action-clear-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const emptyTitle = Locator('.ClaudeEmptyTitle')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // The real focus of the prompt, which the keys need. With the reused test
  // page, the prompt can already have the focus, so the view also gets the
  // focus event.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)
  await typeKeys(Command, KeyBoard, Locator, '/clear')
  await expect(selected).toHaveText('Clear session')

  // Enter runs Clear session: the conversation is cleared, and the prompt is
  // empty and keeps the focus, so the next prompt can be typed right away.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await typeKeys(Command, KeyBoard, Locator, 'n')
  await expect(input).toHaveValue('n')
}
