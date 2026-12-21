import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answerAfterRender,
  answerAfterRenderText,
  defaultSideBarWidth,
  resizeSideBar,
  sideBarSelector,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.long-prompt-fits'

// Longer than the characters that make a prompt long, but in a wide side bar
// it fits in the three lines that a clamped prompt shows.
const prompt = 'what should we do in this project now? any new features? any bug fixes? with what should we continue?'

export const test: Test = async ({ Command, expect, Locator }) => {
  const sideBar = Locator(sideBarSelector)
  try {
    await resizeSideBar(Command, 600)
    await expect(sideBar).toHaveCSS('width', '600px')
    // The answer arrives after the prompt has been rendered, see answerAfterRender.
    await useMockDataAndShowClaude(Command, answerAfterRender)

    await submitPrompt(Command, prompt)

    const userMessageText = Locator('.ClaudeUserMessageText')
    const toggle = Locator('.ClaudeUserMessageToggle')
    const output = Locator('.ClaudeAssistantText')
    await expect(userMessageText).toHaveClass('ClaudeUserMessageClamped')
    await expect(output).toHaveText(answerAfterRenderText)
    // Nothing of the prompt is hidden, so Show more would do nothing and is not shown.
    await expect(toggle).toHaveCSS('visibility', 'hidden')
    await expect(toggle).toHaveCSS('position', 'absolute')

    // In a narrow side bar the prompt wraps past its three lines, so its toggle
    // is shown. The answer of a short second prompt arrives after the resized
    // side bar has been rendered.
    await resizeSideBar(Command, defaultSideBarWidth)
    await expect(sideBar).toHaveCSS('width', '220px')
    await submitPrompt(Command, 'Continue')
    await expect(toggle).toHaveCSS('visibility', 'visible')
    await expect(toggle).toHaveCSS('position', 'static')
    await expect(toggle).toHaveText('Show more')
  } finally {
    // The tests share one page.
    await resizeSideBar(Command, defaultSideBarWidth)
  }
}
