import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-process-malformed-control-request'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [
      {
        events: [
          ...textEvents('Checking.'),
          // The mock CLI waits for the response to the request before it
          // continues the turn.
          { request: { subtype: 'unknown_subtype' }, request_id: 'mock-request-1', type: 'control_request' },
          ...textEvents('Still working.', 'mock-message-2'),
          successResult('Still working.'),
        ],
        prompt: 'Go',
      },
    ],
  })
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  const secondStatus = statuses.nth(1)
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  const thirdOutput = outputs.nth(2)
  const errors = Locator('.ClaudeErrorMessage')
  const question = Locator('.ClaudeQuestion')
  const plan = Locator('.ClaudePlan')

  await submitPrompt(Command, 'Go')
  await expect(firstStatus).toHaveText('Done')
  await expect(firstOutput).toHaveText('Checking.')
  await expect(secondOutput).toHaveText('Still working.')
  await expect(errors).toHaveCount(0)
  await expect(question).toHaveCount(0)
  await expect(plan).toHaveCount(0)

  // The session keeps working after the unknown request.
  await submitPrompt(Command, 'Next')
  await expect(secondStatus).toHaveText('Done')
  await expect(thirdOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Next')
}
