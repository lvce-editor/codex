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

export const name = 'claude.virtual-dom-view.tool-summary-outside-workspace'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  await Workspace.setUri(tmpDir)
  // A sibling folder that shares the name prefix of the workspace is outside it.
  const outsidePath = `${dir}-other/notes.ts`
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: outsidePath }),
      toolResultEvent('tool-1', 'const notes = 1'),
      ...textEvents('The file has notes.', 'mock-message-2'),
      successResult('The file has notes.'),
    ],
  })

  await submitPrompt(Command, 'Read notes.ts')

  // A file outside the workspace keeps its absolute path.
  const tool = Locator('.ClaudeToolCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText(outsidePath)
}
