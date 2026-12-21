import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-hr-after-table'

const reply = ['| Name | Kind |', '| --- | --- |', '| main.ts | file |', '', '---', '', 'H3 heading'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'List the files')

  const text = Locator('.ClaudeAssistantText')
  const table = text.locator('table.ClaudeMarkdownTable')
  const rule = text.locator('hr.ClaudeMarkdownRule')
  const paragraphs = text.locator('.ClaudeMarkdownParagraph')
  await expect(table).toHaveCount(1)
  await expect(rule).toHaveCount(1)
  await expect(paragraphs).toHaveCount(1)
  await expect(paragraphs).toHaveText('H3 heading')
}
