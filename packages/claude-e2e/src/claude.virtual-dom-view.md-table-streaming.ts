import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-streaming'

// The table arrives one row at a time: header, delimiter, then each body row.
const chunks = ['| Step | Status |\n', '| --- | --- |\n', '| build | passed |\n', '| lint | passed |\n', '| e2e | passed |']

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks,
    delayMs: 20,
  })

  await submitPrompt(Command, 'Report the steps')

  const text = Locator('.ClaudeAssistantText')
  const rows = text.locator('table.ClaudeMarkdownTable tbody tr')
  const lastCell = text.locator('table.ClaudeMarkdownTable td').nth(4)
  const paragraphs = text.locator('.ClaudeMarkdownParagraph')
  await expect(rows).toHaveCount(3)
  await expect(lastCell).toHaveText('e2e')
  // The raw pipe lines never show as paragraph text, not even at the end.
  await expect(paragraphs).toHaveCount(0)
}
