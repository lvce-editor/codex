import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.hooks-dialog-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {})

  const dialog = Locator('.ClaudeHooksDialog')
  const empty = Locator('.ClaudeHooksEmpty')
  const emptyTitle = Locator('.ClaudeHooksEmptyTitle')
  const emptyText = Locator('.ClaudeHooksEmptyText')
  const events = Locator('.ClaudeHooksEvent')
  const link = Locator('.ClaudeHooksLink')

  // Without hooks, the dialog explains what hooks are.
  await clickButton(Command, 'slash:hooks')
  await expect(dialog).toBeVisible()
  await expect(empty).toBeVisible()
  await expect(emptyTitle).toHaveText('No hooks configured')
  await expect(emptyText).toHaveText(
    'Hooks run your commands, prompts, or HTTP calls in response to Claude Code events like tool calls and prompt submission.',
  )
  await expect(events).toHaveCount(0)
  await expect(link).toHaveText('Learn more about hooks')

  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
}
