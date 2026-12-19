import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { exitPlanModeEvents, selectPermissionMode, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-markdown-rendered'

const plan = [
  '# Add multiply',
  '',
  '## Changes',
  '',
  '1. Add `multiply` to **math.js**',
  '2. Add math.test.js',
  '',
  '- multiply(2, 3) is 6',
  '- multiplying by zero gives 0',
  '',
  '```js',
  'export const multiply = (a, b) => a * b',
  '```',
].join('\n')

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...exitPlanModeEvents('tool-1', plan), successResult('Okay.')],
  })
  try {
    await selectPermissionMode(Command, 'plan')
    await submitPrompt(Command, 'Plan how to add multiply')

    const card = Locator('.ClaudePlan')
    const headings = Locator('.ClaudePlanBody .ClaudeMarkdownHeading')
    const firstHeading = headings.nth(0)
    const secondHeading = headings.nth(1)
    const lists = Locator('.ClaudePlanBody .ClaudeMarkdownList')
    const items = Locator('.ClaudePlanBody .ClaudeMarkdownList li')
    const code = Locator('.ClaudePlanBody .ClaudeCodeBlock')
    const inlineCode = Locator('.ClaudePlanBody code').nth(0)
    const strong = Locator('.ClaudePlanBody strong')

    // The plan is rendered as Markdown, not as raw text.
    await expect(card).toBeVisible()
    await expect(headings).toHaveCount(2)
    await expect(firstHeading).toHaveText('Add multiply')
    await expect(secondHeading).toHaveText('Changes')
    await expect(lists).toHaveCount(2)
    await expect(items).toHaveCount(4)
    await expect(inlineCode).toHaveText('multiply')
    await expect(strong).toHaveText('math.js')
    await expect(code).toHaveText('export const multiply = (a, b) => a * b')

    await KeyBoard.press('Escape')
    await expect(card).toHaveCount(0)
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
