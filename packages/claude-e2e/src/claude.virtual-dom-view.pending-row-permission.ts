import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  permissionRequestEvents,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.pending-row-permission'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Adding multiply.'),
      // In manual mode the CLI asks for the permission to edit.
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      ...textEvents('Added multiply to math.js.', 'mock-message-2'),
      successResult('Added multiply to math.js.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const toolName = tool.locator('.ClaudeToolName')
  const statusRow = Locator('.ClaudeRunStatusRow')
  const elapsed = Locator('.ClaudeRunElapsed')
  const status = Locator('.ClaudeRunStatus')
  const transcript = Locator('.ClaudeTranscript')

  // The Edit that waits for its permission has a pending ring, and no spinner
  // and timer run while Claude waits.
  await expect(card).toBeVisible()
  await expect(toolName).toHaveText('Edit')
  await expect(tool).toHaveClass('ClaudeDotPending')
  await expect(statusRow).toHaveCount(0)
  await expect(elapsed).toHaveCount(0)

  // Yes runs the tool, so its row shows that it succeeded.
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(transcript).toContainText('Added multiply to math.js.')
  await expect(status).toHaveText('')
}
