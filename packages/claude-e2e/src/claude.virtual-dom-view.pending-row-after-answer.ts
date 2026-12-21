import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answeredQuestionsText,
  askQuestionEvents,
  clickButton,
  submitPrompt,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.pending-row-after-answer'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      // After the answer Claude keeps working, and the mock CLI waits, so the
      // turn is still running.
      ...toolUseEvents('tool-2', 'Read', { file_path: '/test/math.js' }),
    ],
    hang: true,
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const tools = Locator('.ClaudeToolCall')
  const questionTool = tools.nth(0)
  const questionResult = questionTool.locator('.ClaudeToolResult')
  const readTool = tools.nth(1)
  const statusRow = Locator('.ClaudeRunStatusRow')
  const spinner = Locator('.ClaudeRunSpinner')
  const status = Locator('.ClaudeRunStatus')

  await expect(questionTool).toHaveClass('ClaudeDotPending')
  await expect(statusRow).toHaveCount(0)

  await clickButton(Command, 'questionOption:0:1')
  await clickButton(Command, 'submitQuestion')

  // After the answer, the row of the question shows its result and that it
  // succeeded. The next tool call runs, and the spinner of the running turn is
  // back.
  await expect(card).toHaveCount(0)
  await expect(questionTool).toHaveClass('ClaudeDotSuccess')
  // The answered question is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(questionResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'New file' }))
  await expect(readTool).toHaveClass('ClaudeDotProgress')
  await expect(statusRow).toHaveCount(1)
  await expect(spinner).toHaveCount(1)

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
