import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  npmInitSuggestion,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bash-rule-bold'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // The CLI suggests to save the rule `Bash(npm init *)` for the local settings.
      ...bashPermissionEvents('tool-1', 'npm init -y --scope=@comparison', 'Initialize package.json with scope', {
        suggestions: [npmInitSuggestion],
      }),
      toolResultEvent('tool-1', 'Wrote to /test/package.json'),
      ...textEvents('npm init created a scoped package.json.', 'mock-message-2'),
      successResult('npm init created a scoped package.json.'),
    ],
  })
  await submitPrompt(Command, 'Run npm init -y --scope=@comparison')

  const card = Locator('.ClaudePermission')
  const allowAlways = Locator('.ClaudePermissionOption').nth(1)
  const rule = Locator('.ClaudePermissionRule')
  const scope = Locator('.ClaudePermissionScope')
  const scopeMenu = Locator('.ClaudePermissionScopeMenu')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')

  // The rule is shown in its own bold element, followed by the scope of the rule.
  await expect(card).toBeVisible()
  await expect(allowAlways).toHaveText('2Yes, allow npm init * for')
  await expect(rule).toHaveText('npm init *')
  await expect(scope).toHaveText('this project (just you)⌄')
  await expect(scopeMenu).toHaveCount(0)

  // Opening the scope menu does not choose the always-allow option.
  await clickButton(Command, 'togglePermissionScope')
  await expect(scopeMenu).toBeVisible()
  await expect(card).toBeVisible()
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveCount(0)

  // Choosing the always-allow option runs the command.
  await clickButton(Command, 'permissionOption:allowAlways')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText('Wrote to /test/package.json')
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
