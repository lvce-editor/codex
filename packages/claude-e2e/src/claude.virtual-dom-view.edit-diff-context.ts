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

export const name = 'claude.virtual-dom-view.edit-diff-context'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'export const add = (a, b) => a + b\nexport const multiply = (a, b) => a * b',
        old_string: 'export const add = (a, b) => a + b',
      }),
      // The unchanged first line is the context of the added second line.
      editToolResultEvent('tool-1', 1, [' export const add = (a, b) => a + b', '+export const multiply = (a, b) => a * b']),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Add multiply to a.ts')

  const card = Locator('.ClaudeDiffCall')
  const cardCount = card.locator('.ClaudeDiffCount')
  const numbers = card.locator('.ClaudeEditNumber')
  const texts = card.locator('.ClaudeEditText')
  const contextLines = card.locator('.ClaudeEditNumberedContext')
  const addedLines = card.locator('.ClaudeEditNumberedAdded')
  const contextNumber = numbers.nth(0)
  const addedNumber = numbers.nth(1)
  const contextText = texts.nth(0)
  const addedText = texts.nth(1)
  await expect(card).toHaveCount(1)
  await expect(cardCount).toHaveText('+1 −0')
  await expect(contextNumber).toHaveText('1')
  await expect(addedNumber).toHaveText('2')
  await expect(contextText).toHaveText('export const add = (a, b) => a + b')
  await expect(addedText).toHaveText('export const multiply = (a, b) => a * b')
  await expect(contextLines).toHaveCount(1)
  await expect(addedLines).toHaveCount(1)
}
