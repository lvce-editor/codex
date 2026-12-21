import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  clickPlanLine,
  exitPlanModeEvents,
  planApprovedText,
  selectPermissionMode,
  setPlanComment,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-comment-sent'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js\n2. Add a test'),
      ...exitPlanModeEvents('tool-2', '# Add multiply\n\n1. Add `multiply` with BigInt to math.js\n2. Add a test', 'mock-plan-request-2'),
      ...textEvents('Plan approved.', 'mock-message-2'),
      successResult('Plan approved.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const hint = Locator('.ClaudePlanHint')
    const body = Locator('.ClaudePlanBody')
    const items = Locator('.ClaudePlanBody li')
    const firstItem = items.nth(0)
    const commentField = Locator('.ClaudePlanComment')
    const commentButton = Locator('.ClaudePlanCommentAdd')
    const comments = Locator('.ClaudePlanCommentItem')
    const firstComment = comments.nth(0)
    const send = Locator('.ClaudePlanFeedbackSend')
    const tools = Locator('.ClaudeToolCall')
    const firstTool = tools.nth(0)
    const firstResult = firstTool.locator('.ClaudeToolResult')
    const secondResult = tools.nth(1).locator('.ClaudeToolResult')

    await expect(hint).toHaveText('Select text in the plan to add comments')
    await expect(commentField).toHaveCount(0)

    // Clicking a line of the plan selects it to comment on it.
    await expect(items).toHaveCount(2)
    await clickPlanLine(Command, 'planLine:2:2')
    await expect(firstItem).toHaveClass('ClaudePlanLineSelected')
    await expect(commentField).toBeVisible()
    await expect(commentField).toHaveAttribute('placeholder', 'Add a comment')
    await setPlanComment(Command, 'use BigInt')
    await clickButton(Command, 'addPlanComment')

    // The comment is listed below the plan and the selection is cleared.
    await expect(commentField).toHaveCount(0)
    await expect(commentButton).toHaveCount(0)
    await expect(comments).toHaveCount(1)
    await expect(firstComment).toContainText('1. Add `multiply` to math.js')
    await expect(firstComment).toContainText('use BigInt')
    await expect(firstItem).toHaveClass('ClaudePlanLineCommented')

    // The comment can be sent without other feedback.
    await expect(send).toBeVisible()
    await clickButton(Command, 'sendPlanFeedback')

    // The plan is denied with the quoted line and the comment, and Claude revises the plan.
    await expect(firstResult).toContainText('> 1. Add `multiply` to math.js')
    await expect(firstResult).toContainText('use BigInt')
    await expect(firstTool).toHaveClass('ClaudeDotFailure')
    await expect(modeButton).toHaveText('Plan')
    await expect(card).toBeVisible()
    await expect(body).toContainText('with BigInt')
    await expect(comments).toHaveCount(0)
    await expect(send).toHaveCount(0)

    await clickButton(Command, 'planOption:acceptManual')
    await expect(card).toHaveCount(0)
    await expect(secondResult).toHaveText(planApprovedText)
    await expect(modeButton).toHaveText('Manual')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
