import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.hover-transition-duration'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {})

  // Toolbar buttons fade their background over 150 ms instead of switching
  // instantly on hover.
  const toolbarButton = Locator('.ClaudeNewChatButton')
  await expect(toolbarButton).toHaveCSS('transition-property', 'background-color')
  await expect(toolbarButton).toHaveCSS('transition-duration', '0.15s')
}
