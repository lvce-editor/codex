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

export const name = 'claude.virtual-dom-view.tool-output-wheel-chains'

// The test page cannot turn the mouse wheel: a wheel event that a test
// dispatches does not scroll. Whether the wheel over long tool output reaches
// the transcript is decided by the output itself: output that cannot scroll
// leaves the wheel to the transcript, and scrollable output passes on the
// wheel at its end while its overscroll behavior is auto.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { events: longToolOutputEvents(60) })
  await submitPrompt(Command, 'Print 60 lines')

  const transcript = Locator('.ClaudeTranscript')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const toggle = Locator('.ClaudeToolResultToggle')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toContainText('line 8')
  await expect(toggle).toHaveText('Show more')

  // Like the Claude Code VS Code extension, the 60 lines are collapsed to their
  // first eight rows of 18px, so the output is no nested scroll area: a wheel of
  // 3000px over it does not move it, and the transcript scrolls instead. The
  // output fills the OUT row of the Bash box, without padding of its own.
  await expect(toolResult).toHaveJSProperty('clientHeight', 144)
  await expect(toolResult).toHaveJSProperty('scrollHeight', 144)
  await scrollToolResult(Command, 3000)
  await expect(toolResult).toHaveJSProperty('scrollTop', 0)
  await scrollTranscript(Command, 300)
  await expect(transcript).toHaveJSProperty('scrollTop', 300)

  // Expanded, the output scrolls inside its card up to its end, and then the
  // wheel chains to the transcript.
  await clickButton(Command, 'toggleTool:result:tool-1')
  await expect(toggle).toHaveText('Show less')
  await expect(toolResult).toHaveJSProperty('scrollHeight', 1080)
  await expect(toolResult).toHaveCSS('overscrollBehaviorY', 'auto')
  await scrollToolResult(Command, 3000)
  await expect(toolResult).toHaveJSProperty('scrollTop', 860)
}
