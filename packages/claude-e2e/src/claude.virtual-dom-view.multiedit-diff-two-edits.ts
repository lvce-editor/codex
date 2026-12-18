// cspell:ignore multiedit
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

export const name = 'claude.virtual-dom-view.multiedit-diff-two-edits'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'MultiEdit', {
        edits: [
          { new_string: 'const a = 2', old_string: 'const a = 1' },
          { new_string: 'let c = 3\nlet d = 4', old_string: 'let b = 2' },
        ],
        file_path: '/src/a.ts',
      }),
      toolResultEvent('tool-1', 'Applied 2 edits to /src/a.ts'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const card = Locator('.ClaudeDiffCall')
  const cardSummary = card.locator('.ClaudeToolSummary')
  const cardCount = card.locator('.ClaudeDiffCount')
  const hunks = card.locator('.ClaudeDiffHunk')
  const removedLines = card.locator('.ClaudeEditRemoved')
  const addedLines = card.locator('.ClaudeEditAdded')
  await expect(card).toHaveCount(1)
  await expect(cardSummary).toHaveText('/src/a.ts')
  await expect(cardCount).toHaveText('+3 −2')
  await expect(hunks).toHaveCount(2)
  await expect(removedLines).toHaveCount(2)
  await expect(addedLines).toHaveCount(3)
}
