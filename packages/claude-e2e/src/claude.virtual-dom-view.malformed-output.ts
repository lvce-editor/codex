import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.malformed-output'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: ['this is not json', '{"type":'],
  })

  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-malformedOutput')
  const error = entry.locator('.ClaudeErrorMessage')
  const detail = entry.locator('.ClaudeErrorDetail')
  await expect(error).toContainText('output could not be read')
  await expect(detail).toHaveText(
    'Received 2 line(s) that are not stream-json.',
  )
}
