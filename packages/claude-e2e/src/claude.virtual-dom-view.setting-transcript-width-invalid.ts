import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  defaultSideBarWidth,
  resizeSideBar,
  sideBarSelector,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.setting-transcript-width-invalid'

const shortAnswer = { events: [...textEvents('A short answer.'), successResult('A short answer.')] }

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  const sideBar = Locator(sideBarSelector)
  const transcript = Locator('.ClaudeTranscript')
  const entry = Locator('.ClaudeEntry')
  const composer = Locator('.ClaudeComposer')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const error = Locator('.ClaudeErrorMessage')
  try {
    await resizeSideBar(Command, 800)
    await expect(sideBar).toHaveCSS('width', '800px')
    // A valid width first, so that the invalid value is seen to change it.
    await Settings.update({ 'claude.transcriptWidth': 600 })
    await useMockDataAndShowClaude(Command, shortAnswer)
    await submitPrompt(Command, 'Hello')
    await expect(output).toHaveText('A short answer.')
    await expect(entry).toHaveJSProperty('offsetWidth', 600)

    // claude.transcriptWidth "abc" uses the default width, wide, which is up
    // to 1280 pixels: the messages and the composer use the whole side bar,
    // with 10 pixels to its edges. No error shows.
    await Settings.update({ 'claude.transcriptWidth': 'abc' })
    await useMockDataAndShowClaude(Command, shortAnswer)
    await submitPrompt(Command, 'Hello')
    await expect(output).toHaveText('A short answer.')
    await expect(status).toHaveText('')
    await expect(transcript).toHaveCSS('padding-left', '10px')
    await expect(transcript).toHaveCSS('padding-right', '10px')
    await expect(composer).toHaveCSS('margin-left', '10px')
    await expect(composer).toHaveCSS('margin-right', '10px')
    await expect(error).toHaveCount(0)
  } finally {
    // The tests share one page.
    await Settings.update({ 'claude.transcriptWidth': 'wide' })
    await resizeSideBar(Command, defaultSideBarWidth)
  }
}
