import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-long'

const longTitle = `Refactor ${'the authentication module '.repeat(10)}`.slice(0, 200)

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    aiTitle: longTitle,
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const bookmarkButton = Locator('.ClaudeBookmarkButton')
  const historyButton = Locator('.ClaudeHistoryButton')
  const newChatButton = Locator('.ClaudeNewChatButton')

  await submitPrompt(Command, 'Refactor the authentication module')
  await expect(outputs).toHaveText('Mock Claude received: Refactor the authentication module')

  // The title is shortened with an ellipsis; its tooltip has the whole title.
  await expect(title).toHaveText(`${longTitle.slice(0, 79)}…`)
  await expect(title).toHaveAttribute('title', longTitle)
  await expect(title).toHaveCSS('text-overflow', 'ellipsis')
  await expect(title).toHaveCSS('white-space', 'nowrap')
  await expect(title).toHaveCSS('overflow', 'hidden')

  // The header buttons stay visible next to it.
  await expect(bookmarkButton).toBeVisible()
  await expect(historyButton).toBeVisible()
  await expect(newChatButton).toBeVisible()
}
