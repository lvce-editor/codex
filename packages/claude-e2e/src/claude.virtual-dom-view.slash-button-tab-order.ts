import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-button-tab-order'

// Tab moves the focus through the buttons of the composer footer in the order
// of the document: from the prompt, the first Tab focuses the + button and the
// second one the / button, followed by the Model and Mode buttons, like in the
// Claude Code VS Code extension. The test keyboard sends key events without
// moving the focus, so the test checks that order.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const footerButtons = Locator('.ClaudeComposerFooter button')
  const firstTab = footerButtons.nth(0)
  const secondTab = footerButtons.nth(1)
  const thirdTab = footerButtons.nth(2)
  const fourthTab = footerButtons.nth(3)
  await expect(firstTab).toHaveAttribute('name', 'toggleAddMenu')
  await expect(secondTab).toHaveAttribute('name', 'toggleSlashMenu')
  await expect(secondTab).toHaveClass('ClaudeSlashButton')
  await expect(thirdTab).toHaveAttribute('name', 'toggleModelMenu')
  await expect(fourthTab).toHaveAttribute('name', 'togglePermissionMenu')

  // None of the footer items before the Model button takes the focus out of order.
  const outOfOrder = Locator('.ClaudeComposerFooter [tabindex]')
  await expect(outOfOrder).toHaveCount(0)
}
