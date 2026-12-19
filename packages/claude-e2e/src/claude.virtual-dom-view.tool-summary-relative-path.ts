import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-summary-relative-path'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: `${dir}/src/a.ts` }),
      toolResultEvent('tool-1', 'const a = 1'),
      ...textEvents('The file has one constant.', 'mock-message-2'),
      successResult('The file has one constant.'),
    ],
  })

  await submitPrompt(Command, 'Read a.ts')

  // A file inside the workspace folder is shown relative to it.
  const tool = Locator('.ClaudeToolCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText('src/a.ts')
}
