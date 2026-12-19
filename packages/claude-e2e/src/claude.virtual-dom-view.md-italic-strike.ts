import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-italic-strike'

const reply = '*italic*, _italic_ and ~~strike~~'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the emphasis')

  const text = Locator('.ClaudeAssistantText')
  const italic = text.locator('em')
  await expect(italic).toHaveCount(2)
  const first = italic.nth(0)
  const second = italic.nth(1)
  await expect(first).toHaveText('italic')
  await expect(second).toHaveText('italic')
  const strike = text.locator('del')
  await expect(strike).toHaveText('strike')
  // The raw `*`, `_` and `~~` markers are not shown as text.
  await expect(text).toHaveText('italic, italic and strike')
}
