import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answerAfterRenderText,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.answer-no-bullet'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/main.ts' }),
      toolResultEvent('tool-1', 'export const a = 1'),
      ...textEvents(answerAfterRenderText, 'mock-message-2'),
      successResult(answerAfterRenderText),
    ],
  })

  await submitPrompt(Command, 'Read main.ts')

  const answers = Locator('.ClaudeAssistantText')
  await expect(answers).toHaveCount(2)
  const answer = answers.nth(1)
  await expect(answer).toHaveText(answerAfterRenderText)
  // Plain answer text has no bullet element: it is not a timeline item, so it
  // has no indent for a bullet either.
  await expect(answer).toHaveCSS('padding-left', '0px')
  const bulletTexts = Locator('.ClaudeTimelineItem.ClaudeAssistantText')
  await expect(bulletTexts).toHaveCount(0)
  // A tool call keeps its status dot and is the only timeline item.
  const timelineItems = Locator('.ClaudeTimelineItem')
  await expect(timelineItems).toHaveCount(1)
  await expect(timelineItems).toHaveClass('ClaudeToolCall')
  await expect(timelineItems).toHaveClass('ClaudeDotSuccess')
}
