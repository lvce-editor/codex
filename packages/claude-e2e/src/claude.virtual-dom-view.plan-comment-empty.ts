import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  clickPlanLine,
  exitPlanModeEvents,
  focusPlanComment,
  selectPermissionMode,
  setPlanComment,
  submitPrompt,
  successResult,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-comment-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...exitPlanModeEvents('tool-1', '# Add multiply\n\n1. Add `multiply` to math.js\n2. Add a test'), successResult('Okay.')],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const items = Locator('.ClaudePlanBody li')
    const secondItem = items.nth(1)
    const selected = Locator('.ClaudePlanLineSelected')
    const commentField = Locator('.ClaudePlanComment')
    const commentButton = Locator('.ClaudePlanCommentAdd')
    const comments = Locator('.ClaudePlanCommentItem')
    const send = Locator('.ClaudePlanFeedbackSend')

    await expect(items).toHaveCount(2)
    await clickPlanLine(Command, 'planLine:3:3')
    await expect(secondItem).toHaveClass('ClaudePlanLineSelected')
    await expect(commentField).toBeVisible()
    await expect(commentField).toBeFocused()
    await expect(commentButton).toHaveAttribute('disabled', '')

    // An empty comment is not added, and there is nothing to send.
    await clickButton(Command, 'addPlanComment')
    await setPlanComment(Command, ' '.repeat(3))
    await clickButton(Command, 'addPlanComment')
    await expect(comments).toHaveCount(0)
    await expect(send).toHaveCount(0)
    await expect(commentField).toBeVisible()
    await expect(commentButton).toHaveAttribute('disabled', '')

    // Escape in the comment field drops the comment, but the plan stays.
    await focusPlanComment(Command)
    await KeyBoard.press('Escape')
    await expect(commentField).toHaveCount(0)
    await expect(selected).toHaveCount(0)
    await expect(card).toBeFocused()
    await expect(comments).toHaveCount(0)

    // Then Escape keeps planning as usual.
    await KeyBoard.press('Escape')
    await expect(card).toHaveCount(0)
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
