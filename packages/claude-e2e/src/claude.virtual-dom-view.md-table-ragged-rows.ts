import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-ragged-rows'

// The first body row has fewer cells than the header, the second has more.
const reply = ['| a | b |', '| --- | --- |', '| only |', '| 1 | 2 | 3 |', '', 'Done.'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the ragged table')

  const text = Locator('.ClaudeAssistantText')
  const rows = text.locator('table.ClaudeMarkdownTable tbody tr')
  const cells = text.locator('table.ClaudeMarkdownTable td')
  const shortRowCell = cells.nth(0)
  const longRowFirstCell = cells.nth(2)
  const longRowSecondCell = cells.nth(3)
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  await expect(rows).toHaveCount(2)
  await expect(cells).toHaveCount(4)
  await expect(shortRowCell).toHaveText('only')
  await expect(longRowFirstCell).toHaveText('1')
  await expect(longRowSecondCell).toHaveText('2')
  await expect(paragraph).toHaveText('Done.')
}
