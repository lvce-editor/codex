import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-alignment'

const reply = ['| Left | Center | Right |', '|:--|:-:|--:|', '| a | b | c |'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Align the columns')

  const table = Locator('.ClaudeAssistantText').locator('table.ClaudeMarkdownTable')
  // Each column has a header cell and a body cell with the alignment class.
  const left = table.locator('.ClaudeMarkdownTableAlignLeft')
  const center = table.locator('.ClaudeMarkdownTableAlignCenter')
  const right = table.locator('.ClaudeMarkdownTableAlignRight')
  await expect(left).toHaveCount(2)
  await expect(center).toHaveCount(2)
  await expect(right).toHaveCount(2)
  const leftBody = left.nth(1)
  const centerBody = center.nth(1)
  const rightBody = right.nth(1)
  await expect(leftBody).toHaveText('a')
  await expect(centerBody).toHaveText('b')
  await expect(rightBody).toHaveText('c')
}
