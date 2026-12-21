// cspell:ignore todos
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.todo-list-malformed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Planning the change.'),
      ...toolUseEvents('tool-1', 'TodoWrite', { items: 'Read math.js' }),
      toolResultEvent('tool-1', 'Todos have been modified successfully.'),
      ...textEvents('The plan is ready.', 'mock-message-2'),
      successResult('The plan is ready.'),
    ],
  })

  await submitPrompt(Command, 'Plan multiply')

  const todoCard = Locator('.ClaudeTodoCall')
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  const toolResult = tool.locator('.ClaudeToolResult')
  const answer = Locator('.ClaudeAssistantText').nth(1)
  await expect(todoCard).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(tool).toHaveCount(1)
  await expect(toolName).toHaveText('Update todos')
  await expect(toolResult).toHaveText('Todos have been modified successfully.')
  await expect(answer).toHaveText('The plan is ready.')
}
