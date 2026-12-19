import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-underscore-identifiers'

const reply = 'Call snake_case_name with 2*3*4 and keep *unclosed text.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the identifiers')

  const text = Locator('.ClaudeAssistantText')
  await expect(text).toHaveText(reply)
  // Identifiers and unmatched markers must not become emphasis.
  const emphasis = text.locator('em')
  const strike = text.locator('del')
  await expect(emphasis).toHaveCount(0)
  await expect(strike).toHaveCount(0)
}
