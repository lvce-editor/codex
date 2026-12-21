import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  exitPlanModeFileEvents,
  selectPermissionMode,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-row-open'

const plan = '# Add multiply\n\n1. Add `multiply` to math.js\n'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris. The plan file is in the home
  // folder, outside of the workspace folder.
  const dir = tmpDir.replace('file://', '')
  await FileSystem.mkdir(`${tmpDir}/workspace`)
  await FileSystem.mkdir(`${tmpDir}/home`)
  await FileSystem.mkdir(`${tmpDir}/home/.claude`)
  await FileSystem.mkdir(`${tmpDir}/home/.claude/plans`)
  await FileSystem.setFiles([{ content: plan, uri: `${tmpDir}/home/.claude/plans/add-multiply.md` }])
  await Workspace.setUri(`${tmpDir}/workspace`)
  await Main.closeAllEditors()
  const planFilePath = `${dir}/home/.claude/plans/add-multiply.md`
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', { content: plan, file_path: planFilePath }),
      toolResultEvent('write-1', `File created successfully at: ${planFilePath}`),
      // Like claude 2.1.353, the tool call has an empty input.
      ...exitPlanModeFileEvents('tool-1', {}, { plan, planFilePath }),
      ...textEvents('I will keep planning.', 'mock-message-2'),
      successResult('I will keep planning.'),
    ],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const rowTitle = Locator('.ClaudePlanRow .ClaudePlanRowTitle')
    const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
    const error = Locator('.ClaudeErrorMessage')
    await expect(rowTitle).toHaveText('Add multiply')
    await expect(rowTitle).toHaveAttribute('title', planFilePath)

    // A click on the plan row opens the plan file in an editor.
    await clickButton(Command, 'openToolFile:tool-1')
    await expect(selectedTabTitle).toHaveText('add-multiply.md')
    await expect(error).toHaveCount(0)
    await Main.closeAllEditors()

    // So does the word plan of the collapsed Write.
    await clickButton(Command, 'openToolFile:write-1')
    await expect(selectedTabTitle).toHaveText('add-multiply.md')
    await expect(error).toHaveCount(0)

    await clickButton(Command, 'planOption:keepPlanning')
  } finally {
    await Main.closeAllEditors()
    await selectPermissionMode(Command, 'manual')
  }
}
