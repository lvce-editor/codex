import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-basic'

const reply = ['| Name | Kind | Size |', '| --- | --- | --- |', '| main.ts | file | 4 KB |', '| src | folder | 12 items |'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'List the files')

  const text = Locator('.ClaudeAssistantText')
  const table = text.locator('table.ClaudeMarkdownTable')
  const headers = table.locator('th')
  const cells = table.locator('td')
  const firstHeader = headers.nth(0)
  const lastHeader = headers.nth(2)
  const firstCell = cells.nth(0)
  const lastCell = cells.nth(5)
  const paragraphs = text.locator('.ClaudeMarkdownParagraph')
  await expect(table).toHaveCount(1)
  await expect(headers).toHaveCount(3)
  await expect(firstHeader).toHaveText('Name')
  await expect(lastHeader).toHaveText('Size')
  await expect(cells).toHaveCount(6)
  await expect(firstCell).toHaveText('main.ts')
  await expect(lastCell).toHaveText('12 items')
  await expect(paragraphs).toHaveCount(0)
}
