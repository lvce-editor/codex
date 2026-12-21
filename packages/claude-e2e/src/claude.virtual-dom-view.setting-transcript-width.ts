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

export const name = 'claude.virtual-dom-view.setting-transcript-width'

const shortAnswer = { events: [...textEvents('A short answer.'), successResult('A short answer.')] }

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  const sideBar = Locator(sideBarSelector)
  const transcript = Locator('.ClaudeTranscript')
  const entry = Locator('.ClaudeEntry')
  const composer = Locator('.ClaudeComposer')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  await Settings.update({ 'claude.transcriptWidth': 600 })
  try {
    await resizeSideBar(Command, 800)
    await expect(sideBar).toHaveCSS('width', '800px')
    await useMockDataAndShowClaude(Command, shortAnswer)
    await submitPrompt(Command, 'Hello')
    await expect(output).toHaveText('A short answer.')
    await expect(status).toHaveText('')

    // claude.transcriptWidth 600: in the wider side bar, the messages and the
    // composer are 600 pixels wide.
    await expect(entry).toHaveJSProperty('offsetWidth', 600)
    await expect(composer).toHaveJSProperty('offsetWidth', 600)

    // Like the Claude Code VS Code extension, narrow caps them at 768 pixels,
    // centered in the side bar.
    await Settings.update({ 'claude.transcriptWidth': 'narrow' })
    await useMockDataAndShowClaude(Command, shortAnswer)
    await submitPrompt(Command, 'Hello')
    await expect(output).toHaveText('A short answer.')
    await expect(entry).toHaveJSProperty('offsetWidth', 768)
    await expect(composer).toHaveJSProperty('offsetWidth', 768)
    await expect(transcript).toHaveCSS('padding-left', '16px')
    await expect(composer).toHaveCSS('margin-left', '16px')
  } finally {
    // The tests share one page.
    await Settings.update({ 'claude.transcriptWidth': 'wide' })
    await resizeSideBar(Command, defaultSideBarWidth)
  }
}
