import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeEvents,
  permissionRequestEvents,
  planApprovedText,
  selectPermissionMode,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-accept-manual'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js'),
      // In manual mode the CLI asks for the permission to edit.
      ...permissionRequestEvents('tool-2', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      ...textEvents('I need the permission to edit math.js.', 'mock-message-2'),
      successResult('I need the permission to edit math.js.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const options = Locator('.ClaudePlanOption')
    const secondOption = options.nth(1)
    const tools = Locator('.ClaudeToolCall')
    const planResult = tools.nth(0).locator('.ClaudeToolResult')
    const editTool = tools.nth(1)
    const editResult = editTool.locator('.ClaudeToolResult')
    const permission = Locator('.ClaudePermission')
    const permissionTitle = Locator('.ClaudePermissionTitle')
    const status = Locator('.ClaudeRunStatus')

    await expect(card).toBeFocused()
    // The arrow keys move the highlight.
    await KeyBoard.press('ArrowDown')
    await expect(secondOption).toHaveText('Yes, and manually approve edits')
    await expect(secondOption).toHaveClass('ClaudePlanOptionFocused')
    await KeyBoard.press('Enter')

    // The mode becomes Manual, so the next edit asks for the permission.
    await expect(card).toHaveCount(0)
    await expect(modeButton).toHaveText('Manual')
    await clickButton(Command, 'toggleTool:tool-1')
    await expect(planResult).toHaveText(planApprovedText)
    await expect(permission).toBeVisible()
    await expect(permissionTitle).toHaveText('Make this edit to math.js?')
    await clickButton(Command, 'permissionOption:deny')
    await expect(permission).toHaveCount(0)
    await expect(editResult).toHaveText('The user declined to allow this edit.')
    await expect(status).toHaveText('')
    await expect(modeButton).toHaveText('Manual')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
