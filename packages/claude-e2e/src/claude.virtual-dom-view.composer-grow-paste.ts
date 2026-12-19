import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { promptLines, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.composer-grow-paste'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  const statuses = Locator('.ClaudeRunStatus')

  await setPrompt(Command, '')
  await expect(input).toHaveCSS('height', '44px')

  // Pasting ten lines changes the prompt in a single input event, and the
  // prompt grows to show all of them: each line is 19.5px high, plus 14px
  // padding.
  const pasted = promptLines(10, 'Pasted line')
  await setPrompt(Command, pasted)
  await expect(input).toHaveValue(pasted)
  await expect(input).toHaveCSS('height', '209px')
  await expect(input).toHaveJSProperty('scrollHeight', 209)
  await expect(statuses).toHaveCount(0)

  // The tests share one page.
  await setPrompt(Command, '')
}
