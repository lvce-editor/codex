import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  rateLimitEvent,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-warning-style'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      rateLimitEvent({
        rateLimitType: 'seven_day',
        status: 'allowed_warning',
        utilization: 0.89,
      }),
      ...textEvents('Still working'),
      successResult('Still working'),
    ],
  })

  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  const warning = Locator('.ClaudeUsageWarning')
  const getMoreUsage = warning.locator('.ClaudeUsageWarningAction').nth(0)
  const dismiss = warning.locator('.ClaudeUsageWarningDismiss')
  await expect(status).toHaveText('Done')

  // Orange text and border, like the Claude Code VS Code extension.
  await expect(warning).toHaveCSS('color', 'rgb(192, 163, 118)')
  await expect(warning).toHaveCSS('borderTopColor', 'rgb(192, 163, 118)')
  // The banner reaches behind the composer, so the two look attached.
  await expect(warning).toHaveCSS('marginBottom', '-10px')
  await expect(warning).toHaveCSS('borderBottomStyle', 'none')
  // Links use the banner's orange color and are underlined.
  await expect(getMoreUsage).toHaveCSS('color', 'rgb(192, 163, 118)')
  await expect(getMoreUsage).toHaveCSS('textDecorationLine', 'underline')
  // The close button is a small transparent × instead of a filled square.
  await expect(dismiss).toHaveCSS('backgroundColor', 'rgba(0, 0, 0, 0)')
  await expect(dismiss).toHaveCSS('width', '18px')
}
