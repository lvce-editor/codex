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

export const name = 'claude.virtual-dom-view.edit-diff-whitespace-only'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Fixing the indentation.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'if (a) {\n    return 1\n}',
        old_string: 'if (a) {\n  return 1\n}',
      }),
      toolResultEvent('tool-1', 'The file /src/a.ts has been updated successfully.'),
      ...textEvents('The indentation is fixed.', 'mock-message-2'),
      successResult('The indentation is fixed.'),
    ],
  })

  await submitPrompt(Command, 'Fix the indentation of a.ts')

  const card = Locator('.ClaudeDiffCall')
  const cardCount = card.locator('.ClaudeDiffCount')
  const removedLines = card.locator('.ClaudeEditRemoved')
  const addedLines = card.locator('.ClaudeEditAdded')
  await expect(card).toHaveCount(1)
  // Only the changed line is shown, with its indentation.
  await expect(cardCount).toHaveText('+1 −1')
  await expect(removedLines).toHaveCount(1)
  await expect(addedLines).toHaveCount(1)
  await expect(removedLines).toHaveText('  return 1')
  await expect(addedLines).toHaveText('    return 1')
}
