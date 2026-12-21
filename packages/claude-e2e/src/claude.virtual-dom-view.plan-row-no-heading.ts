import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeFileEvents,
  selectPermissionMode,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-row-no-heading'

const planFilePath = '/home/user/.claude/plans/plan-how-to-add-hashed-meteor.md'

// A plan without a heading; the # in the code block is no heading either.
const plan = 'Add `multiply` to math.js and test it.\n\n```sh\n# run the tests\nnpm test\n```\n'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeFileEvents('tool-1', { plan, planFilePath }, { plan, planFilePath }),
      ...textEvents('I will keep planning.', 'mock-message-2'),
      successResult('I will keep planning.'),
    ],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const rowName = Locator('.ClaudePlanRow .ClaudeToolName')
    const rowTitle = Locator('.ClaudePlanRow .ClaudePlanRowTitle')
    await expect(rowName).toHaveText("Claude's plan")
    // Without a heading, the row shows the file name of the plan.
    await expect(rowTitle).toHaveText('plan-how-to-add-hashed-meteor.md')
    await expect(rowTitle).toHaveAttribute('title', planFilePath)

    await clickButton(Command, 'planOption:keepPlanning')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
