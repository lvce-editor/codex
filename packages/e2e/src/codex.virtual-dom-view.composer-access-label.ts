import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowCodex } from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.composer-access-label'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [], {
    config: {
      approval_policy: 'on-request',
      model: 'mock-codex',
      model_reasoning_effort: 'high',
      sandbox_mode: 'read-only',
    },
  })

  const access = Locator('.CodexAccessLabel')
  const model = Locator('.CodexModelLabel')
  await expect(access).toHaveText('Read only')
  await expect(model).toHaveText('Mock Codex High')
}
