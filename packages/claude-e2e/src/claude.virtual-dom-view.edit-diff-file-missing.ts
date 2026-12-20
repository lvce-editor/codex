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

export const name = 'claude.virtual-dom-view.edit-diff-file-missing'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/missing.ts',
        new_string: 'export const add = (a, b) => a + b\nexport const multiply = (a, b) => a * b',
        old_string: 'export const add = (a, b) => a + b',
      }),
      // Without a structuredPatch, the diff of the edit has no line numbers.
      toolResultEvent('tool-1', 'The file /src/missing.ts has been updated successfully.'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Add multiply to missing.ts')

  const card = Locator('.ClaudeDiffCall')
  const addedLines = card.locator('.ClaudeEditAdded')
  const numbers = card.locator('.ClaudeEditNumber')
  const errors = Locator('.ClaudeErrorMessage')
  await expect(card).toHaveCount(1)
  await expect(numbers).toHaveCount(0)
  await expect(addedLines).toHaveCount(1)
  await expect(addedLines).toHaveText('export const multiply = (a, b) => a * b')
  await expect(errors).toHaveCount(0)
}
