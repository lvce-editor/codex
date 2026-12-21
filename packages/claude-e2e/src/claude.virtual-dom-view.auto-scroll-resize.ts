import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  checkTranscriptAtBottom,
  defaultSideBarWidth,
  longAnswerChunks,
  resizeSideBar,
  sideBarSelector,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.auto-scroll-resize'

export const test: Test = async ({ Command, expect, Locator }) => {
  const sideBar = Locator(sideBarSelector)
  try {
    await resizeSideBar(Command, 600)
    await expect(sideBar).toHaveCSS('width', '600px')
    await useMockDataAndShowClaude(Command, {
      chunks: longAnswerChunks(60),
    })
    await submitPrompt(Command, 'Write a long answer')

    const output = Locator('.ClaudeAssistantText')
    const jump = Locator('.ClaudeJumpToLatestVisible')
    const status = Locator('.ClaudeRunStatus')
    await expect(output).toContainText('Paragraph 60 of the long answer.')
    await expect(status).toHaveText('')
    await checkTranscriptAtBottom(Command, Locator)
    await expect(jump).toHaveCount(0)

    // A narrower side bar wraps the answer into more lines, and the transcript
    // stays at its last line.
    await resizeSideBar(Command, defaultSideBarWidth)
    await expect(sideBar).toHaveCSS('width', '220px')
    await checkTranscriptAtBottom(Command, Locator)
    await expect(jump).toHaveCount(0)

    // Also after the side bar gets wider again.
    await resizeSideBar(Command, 500)
    await expect(sideBar).toHaveCSS('width', '500px')
    await checkTranscriptAtBottom(Command, Locator)
    await expect(jump).toHaveCount(0)
  } finally {
    // The tests share one page.
    await resizeSideBar(Command, defaultSideBarWidth)
  }
}
