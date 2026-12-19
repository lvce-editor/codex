import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-task-list'

const reply = ['- [x] done', '- [ ] open'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the task list')

  const text = Locator('.ClaudeAssistantText')
  const items = text.locator('.ClaudeMarkdownTaskItem')
  const checkboxes = text.locator('.ClaudeMarkdownTaskCheckbox')
  const checked = text.locator('.ClaudeMarkdownTaskCheckboxChecked')
  await expect(items).toHaveCount(2)
  await expect(checkboxes).toHaveCount(2)
  await expect(checked).toHaveCount(1)
  const first = items.nth(0)
  const second = items.nth(1)
  // The exact item text shows that the raw `[x]` and `[ ]` markers are not rendered.
  await expect(first).toHaveText('✓done')
  await expect(second).toHaveText('open')
}
