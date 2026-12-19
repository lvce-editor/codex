import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-table-inline-formatting'

const reply = ['| Command | Effect |', '| --- | --- |', '| `npm test` | **runs** every test |'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Which command runs the tests?')

  const cells = Locator('.ClaudeAssistantText').locator('table.ClaudeMarkdownTable td')
  const commandCell = cells.nth(0)
  const effectCell = cells.nth(1)
  const inlineCode = commandCell.locator('.ClaudeInlineCode')
  const bold = effectCell.locator('strong')
  await expect(inlineCode).toHaveText('npm test')
  await expect(bold).toHaveText('runs')
  await expect(effectCell).toContainText('every test')
}
