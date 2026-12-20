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

export const name = 'claude.virtual-dom-view.bash-rule-scope-user'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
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
  const scope = Locator('.ClaudePermissionScope')
  const scopeMenu = Locator('.ClaudePermissionScopeMenu')
  const scopeItems = Locator('.ClaudePermissionScopeItem')
  const thisProject = scopeItems.nth(0)
  const shared = scopeItems.nth(1)
  const allProjects = scopeItems.nth(2)
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')

  // The scope menu offers the three scopes, and the rule is saved to the chosen one.
  await clickButton(Command, 'togglePermissionScope')
  await expect(scopeMenu).toBeVisible()
  await expect(scopeItems).toHaveCount(3)
  await expect(thisProject).toHaveText('this project (just you)')
  await expect(shared).toHaveText('this project (shared)')
  await expect(allProjects).toHaveText('all projects')
  await clickButton(Command, 'permissionScope:userSettings')
  await expect(scopeMenu).toHaveCount(0)
  await expect(scope).toHaveText('all projects⌄')
  await expect(card).toBeVisible()

  // The always-allow option answers the card with the chosen scope, which runs the command.
  await clickButton(Command, 'permissionOption:allowAlways')
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveText('Wrote to /test/package.json')
}
