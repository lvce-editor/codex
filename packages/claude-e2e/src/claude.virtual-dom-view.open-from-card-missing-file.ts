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

export const name = 'claude.virtual-dom-view.open-from-card-missing-file'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  // The file was deleted after the Read card ran, so it is not created here.
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: `${dir}/deleted.js` }),
      toolResultEvent('tool-1', 'The file was read.'),
      ...textEvents('Done.', 'mock-message-2'),
      successResult('Done.'),
    ],
  })

  await submitPrompt(Command, 'Read deleted.js')

  const link = Locator('.ClaudeToolFileLink')
  // Inside the workspace folder, the link shows the path relative to it.
  await expect(link).toHaveText('deleted.js')

  // The click shows an error and does not crash the view: the card and its
  // link are still there.
  await clickButton(Command, 'openToolFile:tool-1')
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveText(`${dir}/deleted.js does not exist.`)
  const tool = Locator('.ClaudeToolCall')
  await expect(tool).toHaveCount(1)
  await expect(link).toHaveText('deleted.js')
}
