import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusComposer,
  mockRateLimits,
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-status'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowCodex(Command, [], { rateLimits: mockRateLimits })
  await focusComposer(Command)
  await setPrompt(Command, '/stat')
  await KeyBoard.press('Enter')

  const panel = Locator('.CodexStatusPanel')
  const title = Locator('.CodexStatusPanelTitle')
  const labels = Locator('.CodexRateLimitRow .CodexRateLimitLabel')
  const bars = Locator('.CodexRateLimitBar')
  const remaining = Locator('.CodexRateLimitRemaining')
  const prompt = Locator('textarea[name="prompt"]')
  await expect(panel).toBeVisible()
  await expect(title).toHaveText('Status')
  await expect(prompt).toHaveValue('')
  const dailyLabel = labels.nth(0)
  const weeklyLabel = labels.nth(1)
  const dailyBar = bars.nth(0)
  const dailyRemaining = remaining.nth(0)
  const weeklyRemaining = remaining.nth(1)
  await expect(dailyLabel).toHaveText('1d limit:')
  await expect(weeklyLabel).toHaveText('Weekly limit:')
  await expect(dailyBar).toHaveText(`${'█'.repeat(17)}${'░'.repeat(3)}`)
  await expect(dailyRemaining).toHaveText('84% left')
  await expect(weeklyRemaining).toHaveText('60% left')

  await clickButton(Command, 'closeStatus')
  await expect(panel).toHaveCount(0)
}
