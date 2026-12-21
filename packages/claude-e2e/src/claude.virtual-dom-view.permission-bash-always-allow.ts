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

export const name = 'claude.virtual-dom-view.permission-bash-always-allow'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...bashPermissionEvents('tool-1', 'npm init -y --scope=@first', 'Initialize package.json with scope', {
        suggestions: [npmInitSuggestion],
      }),
      toolResultEvent('tool-1', 'Wrote @first/package.json'),
      // Like the Claude CLI, the mock CLI asks again only when the response
      // did not save the suggested rule `Bash(npm init *)`.
      ...bashPermissionEvents('tool-2', 'npm init -y --scope=@second', 'Initialize package.json again', {
        requestId: 'mock-permission-request-2',
        suggestions: [npmInitSuggestion],
      }),
      toolResultEvent('tool-2', 'Wrote @second/package.json'),
      ...textEvents('Both commands ran.', 'mock-message-2'),
      successResult('Both commands ran.'),
    ],
  })
  await submitPrompt(Command, 'Run npm init twice')

  const card = Locator('.ClaudePermission')
  const tools = Locator('.ClaudeToolCall')
  const firstResult = tools.nth(0).locator('.ClaudeToolResult')
  const secondResult = tools.nth(1).locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  await clickButton(Command, 'permissionOption:allowAlways')

  // The response carries the suggested rule, so the second npm init command
  // of the turn runs without a card.
  await clickButton(Command, 'toggleTool:tool-1')
  await clickButton(Command, 'toggleTool:tool-2')
  await expect(firstResult).toHaveText('Wrote @first/package.json')
  await expect(secondResult).toHaveText('Wrote @second/package.json')
  await expect(transcript).toContainText('Both commands ran.')
  await expect(status).toHaveText('')
  await expect(card).toHaveCount(0)
}
