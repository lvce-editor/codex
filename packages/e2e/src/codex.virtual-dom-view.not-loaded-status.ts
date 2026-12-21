import type { Test } from '@lvce-editor/test-with-playwright'
import { createSession, useMockDataAndShowCodex } from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.not-loaded-status'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [createSession(1, { type: 'notLoaded' })])

  const status = Locator('.CodexStatusFinished')
  const stop = Locator('button[name="stop:thread-1"]')
  await expect(status).toHaveText('Finished')
  await expect(stop).toHaveCount(0)
}
