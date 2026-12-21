import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.transcript-scrollbar'

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  // The default dark theme, whose scrollbar color is rgba(57, 71, 71, 0.6).
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(100, 20),
  })
  await submitPrompt(Command, 'Write a long answer')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toContainText('Paragraph 100 of the long answer.')

  // Like the Claude Code VS Code extension, the transcript has a thin scrollbar
  // in the theme color on a transparent track, not the light browser default.
  const transcript = Locator('.ClaudeTranscript')
  await expect(transcript).toHaveCSS('scrollbar-width', 'thin')
  await expect(transcript).toHaveCSS('scrollbar-color', 'rgba(57, 71, 71, 0.6) rgba(0, 0, 0, 0)')

  // The prompt input has the same scrollbar.
  const input = Locator('.ClaudeInput')
  await expect(input).toHaveCSS('scrollbar-width', 'thin')
  await expect(input).toHaveCSS('scrollbar-color', 'rgba(57, 71, 71, 0.6) rgba(0, 0, 0, 0)')
}
