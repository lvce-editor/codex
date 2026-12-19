import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { promptLines, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.composer-shrink'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')

  // Each line is 19.5px high, plus 14px padding.
  await setPrompt(Command, promptLines(12))
  await expect(input).toHaveCSS('height', '248px')

  // Deleting lines shrinks the prompt again.
  await setPrompt(Command, promptLines(3))
  await expect(input).toHaveCSS('height', '72.5px')

  // Down to its height for a single line, also when it is empty.
  await setPrompt(Command, 'Line 1')
  await expect(input).toHaveCSS('height', '44px')
  await setPrompt(Command, '')
  await expect(input).toHaveCSS('height', '44px')
}
