import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  oneHourCacheUsage,
  submitPrompt,
  successResult,
  textEventsWithUsage,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-cache-warm'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEventsWithUsage('Cached', oneHourCacheUsage),
      successResult('Cached'),
    ],
  })
  const promptCache = Locator('.ClaudePromptCache')
  await expect(promptCache).toHaveCount(0)

  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveText('Done')
  await expect(promptCache).toHaveText('60m')
  await expect(promptCache).toHaveAttribute(
    'title',
    'Prompt cache warm, about 60 min left.',
  )

  // A new chat does not reuse the cached conversation.
  await Command.executeExtensionCommand('claude.newChat')
  await expect(promptCache).toHaveCount(0)
}
