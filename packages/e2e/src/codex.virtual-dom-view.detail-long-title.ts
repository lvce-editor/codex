import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  activeStatus,
  createSession,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.detail-long-title'

const longTitle =
  'Please review every file in the repository and explain how the build works step by step'

export const test: Test = async ({ Command, expect, Locator }) => {
  const thread = {
    ...createSession(1, activeStatus),
    name: longTitle,
  }
  await useMockDataAndShowCodex(Command, [thread])
  await Command.executeExtensionCommand('codex.openSession', 'thread-1')

  const back = Locator('button[name="back"]')
  const title = Locator('.CodexDetailTitle')
  const stop = Locator('button[name="stop:thread-1"]')
  const prompt = Locator('.CodexComposerCard textarea[name="prompt"]')
  await expect(back).toHaveAttribute('aria-label', 'Back')
  await expect(title).toHaveText(longTitle)
  await expect(title).toHaveAttribute(
    'title',
    `${longTitle} — /workspace/project-1`,
  )
  await expect(stop).toBeVisible()
  await expect(prompt).toBeVisible()
}
