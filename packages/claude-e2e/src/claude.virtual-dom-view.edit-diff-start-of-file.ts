import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  editToolResultEvent,
  submitPrompt,
  successResult,
  textEvents,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.edit-diff-start-of-file'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'const a = 2',
        old_string: 'const a = 1',
      }),
      // The change starts at line 1, so no unchanged line comes before it.
      editToolResultEvent('tool-1', 1, ['-const a = 1', '+const a = 2', ' const b = 3']),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const card = Locator('.ClaudeDiffCall')
  const numbers = card.locator('.ClaudeEditNumber')
  const texts = card.locator('.ClaudeEditText')
  const count = card.locator('.ClaudeDiffCount')
  const contextLines = card.locator('.ClaudeEditNumberedContext')
  const removedNumber = numbers.nth(0)
  const addedNumber = numbers.nth(1)
  const removedText = texts.nth(0)
  const addedText = texts.nth(1)
  await expect(card).toHaveCount(1)
  await expect(count).toHaveText('+1 −1')
  await expect(removedNumber).toHaveText('1')
  await expect(addedNumber).toHaveText('1')
  await expect(removedText).toHaveText('const a = 1')
  await expect(addedText).toHaveText('const a = 2')
  await expect(contextLines).toHaveCount(0)
}
