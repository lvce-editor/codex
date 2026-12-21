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

export const name = 'claude.virtual-dom-view.bash-rule-no-suggestion'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // The request has no permission_suggestions, so there is no rule to save.
      ...bashPermissionEvents('tool-1', 'npm init -y', 'Initialize package.json'),
      toolResultEvent('tool-1', 'Wrote to /test/package.json'),
      ...textEvents('npm init created package.json.', 'mock-message-2'),
      successResult('npm init created package.json.'),
    ],
  })
  await submitPrompt(Command, 'Run npm init -y')

  const card = Locator('.ClaudePermission')
  const options = Locator('.ClaudePermissionOption')
  const yes = options.nth(0)
  const no = options.nth(1)
  const rule = Locator('.ClaudePermissionRule')
  const scope = Locator('.ClaudePermissionScope')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')

  // Neither the always-allow option nor the scope menu is shown.
  await expect(card).toBeVisible()
  await expect(options).toHaveCount(2)
  await expect(yes).toHaveText('Yes')
  await expect(no).toHaveText('NoEsc')
  await expect(rule).toHaveCount(0)
  await expect(scope).toHaveCount(0)

  // Yes still runs the command.
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveText('Wrote to /test/package.json')
}
