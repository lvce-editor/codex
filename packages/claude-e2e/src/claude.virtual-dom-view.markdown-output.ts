import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.markdown-output'

const reply = [
  '## Summary',
  'Run `npm test` before **every** commit.',
  '- first step',
  '- second step',
  '```sh',
  'npm test',
  '```',
].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'How do I test?')

  const text = Locator('.ClaudeAssistantText')
  const heading = text.locator('.ClaudeMarkdownHeading')
  const inlineCode = text.locator('.ClaudeInlineCode')
  const bold = text.locator('strong')
  const items = text.locator('.ClaudeMarkdownList li')
  const codeBlock = text.locator('pre.ClaudeCodeBlock')
  await expect(heading).toHaveText('Summary')
  await expect(inlineCode).toHaveText('npm test')
  await expect(bold).toHaveText('every')
  await expect(items).toHaveCount(2)
  await expect(codeBlock).toHaveText('npm test')
}
