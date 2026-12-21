import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.dialog-focus-trap'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
    usageText: [
      'You are currently using your subscription to power your Claude Code usage',
      '',
      'Current session: 5% used · 1h of 5h · resets 1:50pm (UTC)',
      'Current week (all models): 7% used · day 4 of 7 · resets Dec 21, 10pm (UTC)',
      '',
      "What's contributing to your usage?",
      'Approximate · sessions on this machine only · shares overlap',
      '',
      'Last 24h · 120 requests · 4 sessions',
      '  64%  Start fresh when you switch tasks · run /clear',
      '',
      'Last 7d · 900 requests · 20 sessions',
      '  38%  Run fewer sessions at once · up to 10 at once',
    ].join('\n'),
  })

  const dialog = Locator('.ClaudeDialog')
  const close = Locator('.ClaudeDialog [name="closeUsagePanel"]')
  const manageLink = Locator('.ClaudeDialog [name="openUsagePage"]')
  const day = Locator('.ClaudeDialog [name="usagePeriod:day"]')
  const week = Locator('.ClaudeDialog [name="usagePeriod:week"]')
  const selectedPeriod = Locator('.ClaudeUsagePeriodButtonSelected')

  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(selectedPeriod).toHaveText('Day')
  await expect(dialog).toBeFocused()

  // Tab goes through the controls of the dialog in order.
  await KeyBoard.press('Tab')
  await expect(close).toBeFocused()
  await KeyBoard.press('Tab')
  await expect(manageLink).toBeFocused()
  await KeyBoard.press('Tab')
  await expect(day).toBeFocused()
  await KeyBoard.press('Tab')
  await expect(week).toBeFocused()

  // After the last control, Tab goes back to the first one instead of leaving the dialog.
  await KeyBoard.press('Tab')
  await expect(close).toBeFocused()

  // Before the first control, Shift+Tab goes to the last one.
  await KeyBoard.press('Shift+Tab')
  await expect(week).toBeFocused()
  await KeyBoard.press('Shift+Tab')
  await expect(day).toBeFocused()
  await expect(dialog).toBeVisible()

  // Reopened, the dialog starts over: Tab focuses its first control.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeFocused()
  await KeyBoard.press('Tab')
  await expect(close).toBeFocused()
}
