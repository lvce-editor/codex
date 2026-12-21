import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  longToolOutputEvents,
  scrollToolResult,
  scrollTranscript,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-output-wheel-inside'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { events: longToolOutputEvents(60) })
  await submitPrompt(Command, 'Print 60 lines')

  const transcript = Locator('.ClaudeTranscript')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const toggle = Locator('.ClaudeToolResultToggle')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toggle).toHaveText('Show more')
  await clickButton(Command, 'toggleTool:result:tool-1')
  await expect(toggle).toHaveText('Show less')
  await expect(toolResult).toContainText('line 60')

  // The expanded output is 220px high with room to scroll, so a wheel of 100px
  // over it scrolls the output first and the transcript stays where it is. The
  // output fills the OUT row of the Bash box, without a border or padding.
  await expect(toolResult).toHaveJSProperty('clientHeight', 220)
  await expect(toolResult).toHaveJSProperty('scrollHeight', 1080)
  await scrollTranscript(Command, 300)
  await expect(transcript).toHaveJSProperty('scrollTop', 300)
  await scrollToolResult(Command, 100)
  await expect(toolResult).toHaveJSProperty('scrollTop', 100)
  await expect(transcript).toHaveJSProperty('scrollTop', 300)
}
