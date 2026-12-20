import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeEvents,
  selectPermissionMode,
  submitPrompt,
  successResult,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-stop-while-pending'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js'), successResult('Done.')],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const status = Locator('.ClaudeRunStatus')
    const input = Locator('.ClaudeInput')

    await expect(card).toBeVisible()
    await expect(status).toHaveClass('ClaudeRunStatusRunning')

    // Stopping Claude closes the plan card without changing the mode.
    await clickButton(Command, 'stop')
    await expect(card).toHaveCount(0)
    await expect(status).toHaveText('Stopped')
    await expect(modeButton).toHaveText('Plan')
    await expect(input).toBeFocused()
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
