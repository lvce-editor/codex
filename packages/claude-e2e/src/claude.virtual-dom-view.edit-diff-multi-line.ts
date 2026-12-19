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

export const name = 'claude.virtual-dom-view.edit-diff-multi-line'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/math.ts',
        new_string: 'const one = 1\nconst two = 2\nconst three = 3\nconst four = 4\nconst five = 5',
        old_string: 'let a = 1\nlet b = 2\nlet c = 3',
      }),
      toolResultEvent('tool-1', 'The file /src/math.ts has been updated successfully.'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Edit math.ts')

  const card = Locator('.ClaudeDiffCall')
  const cardCount = card.locator('.ClaudeDiffCount')
  const hunks = card.locator('.ClaudeDiffHunk')
  const removedLines = card.locator('.ClaudeEditRemoved')
  const addedLines = card.locator('.ClaudeEditAdded')
  const firstRemoved = removedLines.nth(0)
  const lastRemoved = removedLines.nth(2)
  const firstAdded = addedLines.nth(0)
  const lastAdded = addedLines.nth(4)
  await expect(card).toHaveCount(1)
  await expect(cardCount).toHaveText('+5 −3')
  await expect(hunks).toHaveCount(1)
  await expect(removedLines).toHaveCount(3)
  await expect(addedLines).toHaveCount(5)
  await expect(firstRemoved).toHaveText('let a = 1')
  await expect(lastRemoved).toHaveText('let c = 3')
  await expect(firstAdded).toHaveText('const one = 1')
  await expect(lastAdded).toHaveText('const five = 5')
}
