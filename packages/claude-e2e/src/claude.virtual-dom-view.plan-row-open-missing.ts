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

export const name = 'claude.virtual-dom-view.plan-row-open-missing'

const plan = '# Add multiply\n\n1. Add `multiply` to math.js\n'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const dir = tmpDir.replace('file://', '')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  // The plan file was deleted after Claude wrote it.
  const planFilePath = `${dir}/.claude/plans/deleted-plan.md`
  await useMockDataAndShowClaude(Command, {
    events: [
      ...exitPlanModeFileEvents('tool-1', {}, { plan, planFilePath }),
      ...textEvents('I will keep planning.', 'mock-message-2'),
      successResult('I will keep planning.'),
    ],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const rowTitle = Locator('.ClaudePlanRow .ClaudePlanRowTitle')
    const tabs = Locator('.MainTab')
    const error = Locator('.ClaudeErrorMessage')
    await expect(rowTitle).toHaveText('Add multiply')

    // A missing plan file is shown as an error instead of an empty editor.
    await clickButton(Command, 'openToolFile:tool-1')
    await expect(error).toContainText(`${planFilePath} does not exist.`)
    await expect(tabs).toHaveCount(0)

    await clickButton(Command, 'planOption:keepPlanning')
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
