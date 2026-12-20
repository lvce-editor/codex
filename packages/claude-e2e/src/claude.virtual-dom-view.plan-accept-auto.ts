import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeEvents,
  planApprovedText,
  selectPermissionMode,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-accept-auto'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js'),
      ...toolUseEvents('tool-2', 'Edit', { file_path: '/test/math.js', new_string: 'export const multiply = (a, b) => a * b', old_string: '' }),
      toolResultEvent('tool-2', 'The file /test/math.js has been updated successfully.'),
      ...textEvents('Added multiply.', 'mock-message-2'),
      successResult('Added multiply.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await expect(modeButton).toHaveText('Plan')

    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const title = Locator('.ClaudePlanTitle')
    const options = Locator('.ClaudePlanOption')
    const firstOption = options.nth(0)
    const tools = Locator('.ClaudeToolCall')
    const planResult = tools.nth(0).locator('.ClaudeToolResult')
    const editTool = tools.nth(1)
    const editName = editTool.locator('.ClaudeToolName')
    const answer = Locator('.ClaudeAssistantText')
    const status = Locator('.ClaudeRunStatus')
    const input = Locator('.ClaudeInput')

    // Like the Claude Code VS Code extension, the plan card asks to accept the
    // plan, with auto mode highlighted.
    await expect(card).toBeVisible()
    await expect(card).toBeFocused()
    await expect(title).toHaveText('Accept this plan?')
    await expect(options).toHaveCount(3)
    await expect(firstOption).toHaveText('Yes, and use auto mode')
    await expect(firstOption).toHaveClass('ClaudePlanOptionFocused')
    await expect(status).toHaveText('Running…')

    // Enter accepts the highlighted choice.
    await KeyBoard.press('Enter')

    // The mode switches to Auto and Claude implements the plan in the same turn.
    await expect(card).toHaveCount(0)
    await expect(modeButton).toHaveText('Auto')
    await clickButton(Command, 'toggleTool:tool-1')
    await expect(planResult).toHaveText(planApprovedText)
    await expect(editName).toHaveText('Edit')
    await expect(editTool).toHaveClass('ClaudeDotSuccess')
    await expect(answer).toHaveText('Added multiply.')
    await expect(status).toHaveText('')
    await expect(input).toBeFocused()
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
