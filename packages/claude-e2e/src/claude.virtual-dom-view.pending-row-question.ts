import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { askQuestionEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.pending-row-question'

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
      ...textEvents('I will put multiply in a new file.', 'mock-message-2'),
      successResult('I will put multiply in a new file.'),
    ],
  })

  await submitPrompt(Command, 'Ask me where multiply should live')

  const card = Locator('.ClaudeQuestion')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const toolName = tool.locator('.ClaudeToolName')
  const statusRow = Locator('.ClaudeRunStatusRow')
  const spinner = Locator('.ClaudeRunSpinner')
  const elapsed = Locator('.ClaudeRunElapsed')
  const status = Locator('.ClaudeRunStatus')

  // Like the Claude Code VS Code extension, the row of the question reads
  // Question and has a pending ring instead of a blinking dot.
  await expect(card).toBeVisible()
  await expect(toolName).toHaveText('Question')
  await expect(tool).toHaveClass('ClaudeDotPending')

  // While Claude waits for the answer, no spinner, verb and timer run.
  await expect(statusRow).toHaveCount(0)
  await expect(spinner).toHaveCount(0)
  await expect(elapsed).toHaveCount(0)

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
