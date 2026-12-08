import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  apiErrorEvents,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.overloaded'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: apiErrorEvents('overloaded', 'Overloaded'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const error = Locator('.ClaudeEntryError-overloaded .ClaudeErrorMessage')
  await expect(error).toHaveText(
    'Claude is overloaded right now. Try again in a moment.',
  )
}
