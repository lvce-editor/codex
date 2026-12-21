import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  askQuestionEvents,
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.question-card-collapse'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...askQuestionEvents('tool-1', [
        {
          header: 'Location',
          options: [{ label: 'math.js' }, { label: 'New file' }],
          question: 'Where should the multiply function live?',
        },
      ]),
      ...textEvents('Okay, I will not change anything.', 'mock-message-2'),
      successResult('Okay, I will not change anything.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const header = Locator('.ClaudeQuestionHeader')
  const title = Locator('.ClaudeQuestionTitle')
  const actions = Locator('.ClaudeQuestionTop .ClaudeQuestionActions')
  const collapse = actions.locator('.ClaudeQuestionCollapse')
  const close = actions.locator('.ClaudeQuestionClose')
  const options = Locator('.ClaudeQuestionOption')
  const submit = Locator('.ClaudeQuestionSubmit')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const toolResult = tool.locator('.ClaudeToolResult')

  // Like the Claude Code VS Code extension, the title row has a collapse and a
  // close button, and the header is not shown in capitals.
  await expect(card).toBeVisible()
  await expect(header).toHaveText('Location')
  await expect(header).toHaveCSS('text-transform', 'none')
  await expect(collapse).toHaveAttribute('aria-expanded', 'true')
  await expect(collapse).toHaveAttribute('title', 'Collapse the question')
  await expect(close).toHaveAttribute('title', 'Cancel')
  await expect(options).toHaveCount(3)

  // Collapsing keeps the question but hides the options and Submit answer.
  await clickButton(Command, 'toggleQuestionCollapsed')
  await expect(card).toHaveClass('ClaudeQuestionCollapsed')
  await expect(collapse).toHaveAttribute('aria-expanded', 'false')
  await expect(collapse).toHaveAttribute('title', 'Expand the question')
  await expect(title).toHaveText('Where should the multiply function live?')
  await expect(options).toHaveCount(0)
  await expect(submit).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotPending')

  // Expanding shows them again.
  await clickButton(Command, 'toggleQuestionCollapsed')
  await expect(collapse).toHaveAttribute('aria-expanded', 'true')
  await expect(options).toHaveCount(3)
  await expect(submit).toHaveCount(1)

  // The close button cancels the questions.
  await clickButton(Command, 'cancelQuestion')
  await expect(card).toHaveCount(0)
  await expect(toolResult).toHaveText('The user declined to answer the questions.')
  await expect(tool).toHaveClass('ClaudeDotFailure')
}
