import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { contextResult, contextUsage, submitPrompt, textEventsWithUsage, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-threshold-shown'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  await Settings.update({ 'claude.contextUsageThreshold': 50 })
  try {
    await useMockDataAndShowClaude(Command, {
      events: [...textEventsWithUsage('Done', contextUsage(100_200)), contextResult('Done')],
    })
    const contextPill = Locator('.ClaudeContextUsage')
    const status = Locator('.ClaudeRunStatus')
    await expect(contextPill).toHaveCount(0)

    await submitPrompt(Command, 'Hello')

    // 60 % of the context is used, more than the threshold of 50 %.
    await expect(status).toHaveText('')
    await expect(contextPill).toBeVisible()
    await expect(contextPill).toHaveText('60%')
    await expect(contextPill).toHaveAttribute('aria-label', '60% context used')
    await expect(contextPill).toHaveAttribute('title', '40% of context remaining until auto-compact.')

    // A new chat has used no context yet.
    await Command.executeExtensionCommand('claude.newChat')
    await expect(contextPill).toHaveCount(0)
  } finally {
    await Settings.update({ 'claude.contextUsageThreshold': 50 })
  }
}
