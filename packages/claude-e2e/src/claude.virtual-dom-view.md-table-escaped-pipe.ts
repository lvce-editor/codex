import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-escaped-pipe'

const reply = ['| Expression | Meaning |', '| --- | --- |', '| a \\| b | either a or b |'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Explain the pipe')

  const cells = Locator('.ClaudeAssistantText').locator('table.ClaudeMarkdownTable td')
  const expression = cells.nth(0)
  const meaning = cells.nth(1)
  await expect(cells).toHaveCount(2)
  await expect(expression).toHaveText('a | b')
  await expect(meaning).toHaveText('either a or b')
}
