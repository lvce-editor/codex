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

export const name = 'claude.virtual-dom-view.tool-summary-grep'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Searching for TODO comments.'),
      ...toolUseEvents('tool-1', 'Grep', { path: `${dir}/src`, pattern: 'TODO' }),
      toolResultEvent('tool-1', 'src/a.ts:1: TODO'),
      ...textEvents('There is one TODO.', 'mock-message-2'),
      successResult('There is one TODO.'),
    ],
  })

  await submitPrompt(Command, 'Find the TODO comments')

  // Grep shows its pattern and the path it searches.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('Grep')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText('TODO in src')
}
