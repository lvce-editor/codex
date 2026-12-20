import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-task-items'

const reply = ['- [x] done', '- [ ] open'].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the tasks')

  const text = Locator('.ClaudeAssistantText')
  const inputs = text.locator('input')
  const checkboxes = text.locator('.ClaudeMarkdownTaskCheckbox')
  const done = checkboxes.nth(0)
  const open = checkboxes.nth(1)
  await expect(checkboxes).toHaveCount(2)
  // The items are read-only marks, not native checkboxes.
  await expect(inputs).toHaveCount(0)
  // A done item shows a check mark in an outlined box, like the Claude Code VS
  // Code extension, instead of a filled blue box.
  await expect(done).toHaveText('✓')
  await expect(done).toHaveAttribute('aria-checked', 'true')
  await expect(done).toHaveCSS('backgroundColor', 'rgba(0, 0, 0, 0)')
  await expect(done).toHaveCSS('borderTopStyle', 'solid')
  // An open item has an empty box.
  await expect(open).toHaveText('')
  await expect(open).toHaveAttribute('aria-checked', 'false')
  await expect(open).toHaveCSS('backgroundColor', 'rgba(0, 0, 0, 0)')
}
