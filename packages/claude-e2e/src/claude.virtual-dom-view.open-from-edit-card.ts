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

export const name = 'claude.virtual-dom-view.open-from-edit-card'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  // The file after the edit: the edited line is the second line.
  await FileSystem.setFiles([{ content: 'export const add = (a, b) => a + b\nexport const sub = (a, b) => a - b\n', uri: `${tmpDir}/math.js` }])
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Fixing the subtraction.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: `${dir}/math.js`,
        new_string: 'export const sub = (a, b) => a - b',
        old_string: 'export const sub = (a, b) => a * b',
      }),
      toolResultEvent('tool-1', 'The file has been updated.'),
      ...textEvents('Subtraction is fixed.', 'mock-message-2'),
      successResult('Subtraction is fixed.'),
    ],
  })

  await submitPrompt(Command, 'Fix sub')

  const link = Locator('.ClaudeToolFileLink')
  // Inside the workspace folder, the link shows the path relative to it.
  await expect(link).toHaveText('math.js')

  // The editor opens the file with the cursor on the edited line, the second
  // line, which is row 1 of the selection [startRow, startColumn, endRow,
  // endColumn].
  await clickButton(Command, 'openToolFile:tool-1')
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  await expect(chipLabel).toHaveText('math.js')
  const selections = (await Command.execute('GetActiveEditor.getSelections')) as readonly number[]
  if (selections.join(',') !== '1,0,1,0') {
    throw new Error(`Expected the cursor on the edited line 2, got selections ${selections.join(',')}`)
  }

  await Main.closeAllEditors()
}
