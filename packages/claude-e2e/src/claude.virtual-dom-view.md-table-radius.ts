import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-radius'

const reply = ['| Name | Kind |', '| --- | --- |', '| main.ts | file |', '| src | folder |'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'List the files')

  const table = Locator('.ClaudeAssistantText table.ClaudeMarkdownTable')
  const header = table.locator('th').nth(0)
  const firstCell = table.locator('td').nth(0)
  const lastCell = table.locator('td').nth(3)
  await expect(table).toHaveCount(1)
  // Like the Claude Code VS Code extension, the table has a rounded background.
  // Rounded corners only show with separate borders.
  await expect(table).toHaveCSS('borderRadius', '8px')
  await expect(table).toHaveCSS('borderCollapse', 'separate')
  // Rows are divided by a line above each body row; there are no column lines
  // and no line above the header.
  await expect(header).toHaveCSS('borderTopWidth', '0px')
  await expect(header).toHaveCSS('borderLeftWidth', '0px')
  await expect(firstCell).toHaveCSS('borderTopWidth', '1px')
  await expect(firstCell).toHaveCSS('borderLeftWidth', '0px')
  await expect(lastCell).toHaveCSS('borderTopWidth', '1px')
  await expect(lastCell).toHaveCSS('borderRightWidth', '0px')
}
