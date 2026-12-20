// cspell:ignore webfetch
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolPermissionDeniedText,
  toolPermissionEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-webfetch'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // Like claude 2.1.353, the request describes WebFetch with its URL and
      // suggests allowing its domain.
      ...toolPermissionEvents(
        'tool-1',
        'WebFetch',
        { prompt: 'Summarize the page in one word.', url: 'https://example.com' },
        {
          description: 'https://example.com',
          suggestions: [
            {
              behavior: 'allow',
              destination: 'localSettings',
              rules: [{ ruleContent: 'domain:example.com', toolName: 'WebFetch' }],
              type: 'addRules',
            },
          ],
        },
      ),
      ...textEvents('I could not read example.com.', 'mock-message-2'),
      successResult('I could not read example.com.'),
    ],
  })
  await submitPrompt(Command, 'Summarize example.com')

  const card = Locator('.ClaudePermission')
  const title = Locator('.ClaudePermissionTitle')
  const detail = Locator('.ClaudePermissionDetail')
  const description = Locator('.ClaudePermissionDescription')
  const allowDomain = Locator('.ClaudePermissionOption').nth(1)
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const scope = Locator('.ClaudePermissionScope')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  // The card shows the URL once.
  await expect(card).toBeVisible()
  await expect(title).toHaveText('Allow this fetch?')
  await expect(detail).toHaveText('https://example.com')
  await expect(description).toHaveCount(0)
  await expect(allowDomain).toHaveText('2Yes, allow domain:example.com for')
  await expect(scope).toHaveText('this project (just you)⌄')

  // No denies the fetch, and the turn continues.
  await clickButton(Command, 'permissionOption:deny')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(toolPermissionDeniedText('WebFetch'))
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I could not read example.com.')
  await expect(status).toHaveText('')
}
