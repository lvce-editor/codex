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

export const name = 'claude.virtual-dom-view.plan-keep-planning'

const keepPlanningText = 'The user wants to keep planning'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js'),
      ...textEvents('Let me look at the tests first.', 'mock-message-2'),
      ...exitPlanModeEvents('tool-2', '# Add multiply\n\n1. Add `multiply` to math.js\n2. Add math.test.js', 'mock-plan-request-2'),
      ...textEvents('I will keep planning.', 'mock-message-3'),
      successResult('I will keep planning.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const hint = Locator('.ClaudePlanOptionHint')
    const body = Locator('.ClaudePlanBody')
    const tools = Locator('.ClaudeToolCall')
    const firstTool = tools.nth(0)
    const firstResult = firstTool.locator('.ClaudeToolResult')
    const secondResult = tools.nth(1).locator('.ClaudeToolResult')
    const status = Locator('.ClaudeRunStatus')

    await expect(card).toBeFocused()
    await expect(hint).toHaveText('Esc')

    // Escape keeps planning instead of stopping Claude: the tool is denied and
    // Claude continues planning in plan mode.
    await KeyBoard.press('Escape')
    await expect(firstResult).toContainText(keepPlanningText)
    await expect(firstTool).toHaveClass('ClaudeDotFailure')
    await expect(modeButton).toHaveText('Plan')

    // Claude presents the revised plan; No, keep planning works with the mouse
    // too.
    await expect(card).toBeVisible()
    await expect(body).toContainText('Add math.test.js')
    // While Claude waits for the decision, no spinner and timer run.
    await expect(status).toHaveCount(0)
    await clickButton(Command, 'planOption:keepPlanning')
    await expect(card).toHaveCount(0)
    await expect(secondResult).toContainText(keepPlanningText)
    await expect(status).toHaveText('')
    await expect(modeButton).toHaveText('Plan')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
