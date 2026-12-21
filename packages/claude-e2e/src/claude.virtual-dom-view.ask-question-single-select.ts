import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  answeredQuestionsText,
  askQuestionEvents,
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.ask-question-single-select'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          header: 'Location',
          options: [
            { description: 'Add multiply to the existing math.js file.', label: 'math.js' },
            { description: 'Put multiply in its own new file.', label: 'New file' },
          ],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('I will put multiply in a new file.', 'mock-message-2'),
      successResult('I will put multiply in a new file.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const title = Locator('.ClaudeQuestionTitle')
  const header = Locator('.ClaudeQuestionHeader')
  const options = Locator('.ClaudeQuestionOption')
  const labels = Locator('.ClaudeQuestionOptionLabel')
  const firstLabel = labels.nth(0)
  const secondLabel = labels.nth(1)
  const otherLabel = labels.nth(2)
  const descriptions = Locator('.ClaudeQuestionOptionDescription')
  const secondDescription = descriptions.nth(1)
  const second = Locator('#ClaudeQuestionOption-0-1')
  const submit = Locator('.ClaudeQuestionSubmit')
  const hint = Locator('.ClaudeQuestionHint')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const answer = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')

  // Like the Claude Code VS Code extension, the question shows its options
  // as radio buttons with descriptions, an Other option and Submit answer.
  await expect(card).toBeVisible()
  await expect(card).toBeFocused()
  await expect(header).toHaveText('Location')
  await expect(title).toHaveText('Where should the multiply function live?')
  await expect(options).toHaveCount(3)
  await expect(firstLabel).toHaveText('math.js')
  await expect(secondLabel).toHaveText('New file')
  await expect(otherLabel).toHaveText('Other')
  await expect(secondDescription).toHaveText('Put multiply in its own new file.')
  await expect(second).toHaveAttribute('role', 'radio')
  await expect(second).toHaveAttribute('aria-checked', 'false')
  await expect(submit).toHaveText('Submit answer')
  await expect(hint).toHaveText('Esc to cancel')
  // While Claude waits for the answer, no spinner and timer run.
  await expect(status).toHaveCount(0)

  await clickButton(Command, 'questionOption:0:1')
  await expect(second).toHaveAttribute('aria-checked', 'true')
  await expect(second).toHaveClass('ClaudeQuestionOptionChecked')
  await clickButton(Command, 'submitQuestion')

  // The answer goes back to Claude as the result of the tool, and the turn
  // continues.
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(answeredQuestionsText({ 'Where should the multiply function live?': 'New file' }))
  await expect(answer).toHaveText('I will put multiply in a new file.')
  await expect(status).toHaveText('')
}
