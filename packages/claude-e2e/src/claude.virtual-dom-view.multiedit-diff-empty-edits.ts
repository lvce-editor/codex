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

export const name = 'claude.virtual-dom-view.multiedit-diff-empty-edits'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'MultiEdit', { edits: [], file_path: '/src/a.ts' }),
      toolResultEvent('tool-1', 'Applied 0 edits to /src/a.ts'),
      ...textEvents('Nothing changed.', 'mock-message-2'),
      successResult('Nothing changed.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const card = Locator('.ClaudeDiffCall')
  const cardSummary = card.locator('.ClaudeToolSummary')
  const hunks = card.locator('.ClaudeDiffHunk')
  const cardCount = card.locator('.ClaudeDiffCount')
  await expect(card).toHaveCount(1)
  await expect(cardSummary).toHaveText('/src/a.ts')
  await expect(hunks).toHaveCount(0)
  await expect(cardCount).toHaveCount(0)
}
