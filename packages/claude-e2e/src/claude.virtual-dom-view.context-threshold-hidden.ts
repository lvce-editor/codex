import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  contextResult,
  contextUsage,
  focusPrompt,
  submitPrompt,
  textEventsWithUsage,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-threshold-hidden'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  await Settings.update({ 'claude.contextUsageThreshold': 80 })
  try {
    await useMockDataAndShowClaude(Command, {
      events: [...textEventsWithUsage('Done', contextUsage(100_200)), contextResult('Done')],
    })
    const contextPill = Locator('.ClaudeContextUsage')
    const footer = Locator('.ClaudeComposerFooter')
    const status = Locator('.ClaudeRunStatus')

    await submitPrompt(Command, 'Hello')

    // 60 % of the context is used, less than the threshold of 80 %.
    await expect(status).toHaveText('')
    await expect(footer).toBeVisible()
    await expect(contextPill).toHaveCount(0)

    // The view reads the setting again when the prompt gets the focus.
    await Settings.update({ 'claude.contextUsageThreshold': 50 })
    await focusPrompt(Command)
    await expect(contextPill).toHaveText('60%')
  } finally {
    await Settings.update({ 'claude.contextUsageThreshold': 50 })
  }
}
