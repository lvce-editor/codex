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

export const name = 'claude.virtual-dom-view.edit-diff-replace-all'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Renaming the variable.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'total',
        old_string: 'sum',
        replace_all: true,
      }),
      toolResultEvent('tool-1', 'The file /src/a.ts has been updated. All occurrences of sum were successfully replaced with total.'),
      ...textEvents('The variable is renamed.', 'mock-message-2'),
      successResult('The variable is renamed.'),
    ],
  })

  await submitPrompt(Command, 'Rename sum to total')

  const card = Locator('.ClaudeDiffCall')
  const cardCount = card.locator('.ClaudeDiffCount')
  const note = card.locator('.ClaudeDiffNote')
  const removedLines = card.locator('.ClaudeEditRemoved')
  const addedLines = card.locator('.ClaudeEditAdded')
  await expect(card).toHaveCount(1)
  await expect(cardCount).toHaveText('+1 −1')
  await expect(note).toHaveText('Replaced all occurrences')
  await expect(removedLines).toHaveText('sum')
  await expect(addedLines).toHaveText('total')
}
