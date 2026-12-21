import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-bash-long-command'

// A multi-line command of more than 300 characters, with a long word that has
// no space to wrap at.
const longCommand = [
  `echo ${'0123456789'.repeat(16)}`,
  ...Array.from({ length: 12 }, (_, index) => `  && echo "step ${index + 1} of the long command"`),
].join(' \\\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...bashPermissionEvents('tool-1', longCommand, 'Run every step'),
      toolResultEvent('tool-1', 'All steps ran'),
      ...textEvents('All steps ran.', 'mock-message-2'),
      successResult('All steps ran.'),
    ],
  })
  await submitPrompt(Command, 'Run every step')

  const card = Locator('.ClaudePermission')
  const command = Locator('.ClaudePermissionCommand')
  const commandText = Locator('.ClaudePermissionCommandText')
  const options = Locator('.ClaudePermissionOption')
  const yes = options.nth(0)
  const no = options.nth(1)
  const feedback = Locator('.ClaudePermissionFeedback')
  const result = Locator('.ClaudeToolCall').nth(0).locator('.ClaudeToolResult')

  await expect(card).toBeVisible()
  await expect(commandText).toHaveText(longCommand)
  // The command wraps inside the card, also inside long words, and scrolls
  // when it is higher than the card allows.
  await expect(commandText).toHaveCSS('whiteSpace', 'pre-wrap')
  await expect(commandText).toHaveCSS('overflowWrap', 'anywhere')
  await expect(command).toHaveCSS('overflowY', 'auto')
  // The choices stay visible below it.
  await expect(options).toHaveCount(2)
  await expect(yes).toBeVisible()
  await expect(no).toBeVisible()
  await expect(feedback).toBeVisible()

  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveText('All steps ran')
}
