import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-status-unavailable'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [], { rateLimits: null })
  await setPrompt(Command, '/status')
  await clickButton(Command, 'submitPrompt')

  const panel = Locator('.CodexStatusPanel')
  const message = Locator('.CodexStatusPanelError')
  await expect(panel).toBeVisible()
  await expect(message).toHaveText(
    'Rate limits are unavailable: Rate limits are unavailable for this account',
  )
}
