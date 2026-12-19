import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  npmInitSuggestion,
  submitPrompt,
  successResult,
  textEvents,
  toolPermissionDeniedText,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-bash-deny'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...bashPermissionEvents('tool-1', 'rm -rf build', 'Delete the build folder', { suggestions: [npmInitSuggestion] }),
      ...textEvents('I left the build folder in place.', 'mock-message-2'),
      successResult('I left the build folder in place.'),
    ],
  })
  await submitPrompt(Command, 'Delete the build folder')

  const card = Locator('.ClaudePermission')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  await clickButton(Command, 'permissionOption:deny')

  // The command shows that it was denied, and the turn continues with
  // Claude's reply.
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(toolPermissionDeniedText('Bash'))
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I left the build folder in place.')
  await expect(status).toHaveText('')
}
