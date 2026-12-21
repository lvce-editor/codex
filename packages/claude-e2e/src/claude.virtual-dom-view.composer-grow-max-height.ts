import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { promptLines, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.composer-grow-max-height'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const root = Locator('.ClaudeRoot')
  const input = Locator('.ClaudeInput')
  // The box of the prompt scrolls it together with its mention tokens.
  const inputBox = Locator('.ClaudeInputBox')
  const transcript = Locator('.ClaudeTranscript')

  // The view of the test page is 677px high.
  await expect(root).toHaveCSS('height', '677px')

  // Sixty lines would be 1184px high. The prompt stops growing at 45% of the
  // height of the view, which is 304.641px in layout units, and scrolls
  // instead.
  await setPrompt(Command, promptLines(60))
  await expect(inputBox).toHaveCSS('height', '304.641px')
  await expect(inputBox).toHaveJSProperty('scrollHeight', 1184)
  await expect(input).toHaveCSS('height', '1184px')
  await expect(transcript).toBeVisible()

  // More lines do not make it higher.
  await setPrompt(Command, promptLines(80))
  await expect(input).toHaveCSS('height', '1574px')
  await expect(inputBox).toHaveCSS('height', '304.641px')

  // The tests share one page.
  await setPrompt(Command, '')
}
