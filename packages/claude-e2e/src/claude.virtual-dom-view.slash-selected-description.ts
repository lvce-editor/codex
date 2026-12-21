import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-selected-description'

const longDescription = (topic: string): string =>
  `Review the ${topic} of the workspace in depth, list every problem that it finds with its file and line, explain why each problem matters and suggest a fix for it`

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('audit-docs', longDescription('documentation')), cliCommand('audit-tests', longDescription('tests'))],
  })

  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const docsDescription = Locator('[name="slash:cli:audit-docs"] .ClaudeSlashItemDescription')
  const testsDescription = Locator('[name="slash:cli:audit-tests"] .ClaudeSlashItemDescription')

  // Like in the Claude Code VS Code extension, the highlighted item shows its
  // whole description over several lines; the other items truncate it.
  await focusPrompt(Command)
  await setPrompt(Command, '/audit')
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveText('/audit-docs')
  await expect(docsDescription).toHaveText(longDescription('documentation'))
  await expect(docsDescription).toHaveCSS('white-space', 'normal')
  await expect(docsDescription).toHaveCSS('text-overflow', 'clip')
  await expect(testsDescription).toHaveCSS('white-space', 'nowrap')
  await expect(testsDescription).toHaveCSS('text-overflow', 'ellipsis')

  // Moving the highlight expands the description of the next item and
  // truncates the previous one.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('/audit-tests')
  await expect(testsDescription).toHaveCSS('white-space', 'normal')
  await expect(testsDescription).toHaveCSS('text-overflow', 'clip')
  await expect(docsDescription).toHaveCSS('white-space', 'nowrap')
  await expect(docsDescription).toHaveCSS('text-overflow', 'ellipsis')
}
