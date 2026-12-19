import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-success-no-label'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents('All set.'), successResult('All set.')],
  })
  await submitPrompt(Command, 'Do it')

  const status = Locator('.ClaudeRunStatus')
  const output = Locator('.ClaudeAssistantText')
  const row = Locator('.ClaudeRunStatusRow')
  await expect(output).toHaveText('All set.')
  await expect(status).toHaveText('')
  await expect(row).toHaveCount(0)
}
