import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.settings-display'

const defaults = {
  'claude.disableLoginPrompt': false,
  'claude.pinPrompt': true,
  'claude.showMessageTimestamps': true,
}

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const separators = Locator('.ClaudeDateSeparator')
  const statuses = Locator('.ClaudeRunStatus')
  const unpinned = Locator('.ClaudeTranscriptUnpinned')
  const userMessage = Locator('.ClaudeUserMessageRow')
  await Settings.update({
    'claude.disableLoginPrompt': true,
    'claude.pinPrompt': false,
    'claude.showMessageTimestamps': false,
  })
  try {
    await useMockDataAndShowClaude(Command, { account: { loggedIn: false } })
    // claude.disableLoginPrompt: no notice asks to log in.
    await expect(emptyTitle).toBeVisible()
    await expect(notice).toHaveCount(0)

    await submitPrompt(Command, 'First question')
    await expect(statuses).toHaveText('')
    // claude.showMessageTimestamps off: no date line.
    await expect(separators).toHaveCount(0)
    // claude.pinPrompt off: the prompt scrolls with its turn.
    await expect(unpinned).toHaveCount(1)
    await expect(userMessage).toHaveCSS('position', 'static')

    // The defaults show all of them again.
    await Settings.update(defaults)
    await useMockDataAndShowClaude(Command, { account: { loggedIn: false } })
    await expect(notice).toBeVisible()
    // A prompt needs a login while the notice asks for one.
    await useMockDataAndShowClaude(Command)
    await submitPrompt(Command, 'First question')
    await expect(statuses).toHaveText('')
    await expect(separators).toHaveCount(1)
    await expect(unpinned).toHaveCount(0)
    await expect(userMessage).toHaveCSS('position', 'sticky')
  } finally {
    await Settings.update(defaults)
  }
}
