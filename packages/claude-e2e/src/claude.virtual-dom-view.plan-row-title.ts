import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeEvents,
  selectPermissionMode,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-row-title'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js\n2. Add math.test.js'),
      ...textEvents('I will keep planning.', 'mock-message-2'),
      successResult('I will keep planning.'),
    ],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const tools = Locator('.ClaudeToolCall')
    const row = Locator('.ClaudePlanRow')
    const rowName = row.locator('.ClaudeToolName')
    const rowTitle = row.locator('.ClaudePlanRowTitle')

    // Like the Claude Code VS Code extension: the ExitPlanMode call is a
    // "Claude's plan" row with the heading of the plan, not a raw
    // ExitPlanMode row.
    await expect(card).toBeVisible()
    await expect(tools).toHaveCount(1)
    await expect(row).toHaveCount(1)
    await expect(rowName).toHaveText("Claude's plan")
    await expect(rowTitle).toHaveText('Add multiply')
    // While Claude waits for the decision, the row shows the pending ring.
    await expect(row).toHaveClass('ClaudeDotPending')

    // The row stays after the decision.
    await clickButton(Command, 'planOption:keepPlanning')
    await expect(card).toHaveCount(0)
    await expect(rowTitle).toHaveText('Add multiply')
    await expect(row).toHaveClass('ClaudeDotFailure')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
