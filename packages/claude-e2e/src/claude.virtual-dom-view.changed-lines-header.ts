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

export const name = 'claude.virtual-dom-view.changed-lines-header'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'const a = 2\nconst b = 3',
        old_string: 'const a = 1',
      }),
      toolResultEvent('tool-1', 'The file /src/a.ts has been updated successfully.'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  const pill = Locator('.ClaudeChangedLines')
  await expect(pill).toHaveCount(0)

  await submitPrompt(Command, 'Edit a.ts')

  const added = pill.locator('.ClaudeChangedLinesAdded')
  const removed = pill.locator('.ClaudeChangedLinesRemoved')
  await expect(pill).toHaveCount(1)
  await expect(added).toHaveText('+2')
  await expect(removed).toHaveText('-1')
  await expect(pill).toHaveAttribute('title', 'Review changes: 1 file, 2 lines added, 1 line removed. May miss changes made outside this session.')
}
