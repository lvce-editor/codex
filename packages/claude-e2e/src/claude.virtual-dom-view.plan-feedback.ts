import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeEvents,
  planApprovedText,
  selectPermissionMode,
  setPlanFeedback,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-feedback'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js'),
      ...exitPlanModeEvents('tool-2', '# Add multiply\n\n1. Add `multiply` to a new file multiply.js', 'mock-plan-request-2'),
      ...textEvents('Plan approved.', 'mock-message-2'),
      successResult('Plan approved.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const feedback = Locator('.ClaudePlanFeedback')
    const send = Locator('.ClaudePlanFeedbackSend')
    const body = Locator('.ClaudePlanBody')
    const tools = Locator('.ClaudeToolCall')
    const firstTool = tools.nth(0)
    const firstResult = firstTool.locator('.ClaudeToolResult')
    const secondResult = tools.nth(1).locator('.ClaudeToolResult')
    const status = Locator('.ClaudeRunStatus')

    await expect(feedback).toHaveAttribute('placeholder', 'Tell Claude what to do instead')
    await expect(send).toHaveCount(0)
    await setPlanFeedback(Command, 'Put multiply in its own file.')
    await expect(send).toBeVisible()
    await clickButton(Command, 'sendPlanFeedback')

    // The plan is denied with the feedback, and Claude revises the plan.
    await clickButton(Command, 'toggleTool:tool-1')
    await clickButton(Command, 'toggleTool:tool-2')
    await expect(firstResult).toContainText('Put multiply in its own file.')
    await expect(firstTool).toHaveClass('ClaudeDotFailure')
    await expect(modeButton).toHaveText('Plan')
    await expect(card).toBeVisible()
    await expect(body).toContainText('a new file multiply.js')
    await expect(feedback).toHaveValue('')

    await clickButton(Command, 'planOption:acceptManual')
    await expect(card).toHaveCount(0)
    await expect(secondResult).toHaveText(planApprovedText)
    await expect(status).toHaveText('')
    await expect(modeButton).toHaveText('Manual')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
