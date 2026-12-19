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

export const name = 'claude.virtual-dom-view.open-from-read-card'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  await FileSystem.setFiles([{ content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` }])
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: `${dir}/math.js` }),
      toolResultEvent('tool-1', '1\texport const add = (a, b) => a + b'),
      ...textEvents('It adds two numbers.', 'mock-message-2'),
      successResult('It adds two numbers.'),
    ],
  })

  await submitPrompt(Command, 'Read math.js')

  // The file name of the Read card is a link.
  const link = Locator('.ClaudeToolFileLink')
  // Inside the workspace folder, the link shows the path relative to it.
  await expect(link).toHaveText('math.js')

  // The click opens the file, which becomes the active editor. The chip of the
  // active file shows its name.
  const chipLabel = Locator('.ClaudeActiveFileLabel')
  await clickButton(Command, 'openToolFile:tool-1')
  await expect(chipLabel).toHaveText('math.js')
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)

  await Main.closeAllEditors()
}
