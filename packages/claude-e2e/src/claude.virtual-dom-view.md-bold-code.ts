import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-bold-code'

const reply = '**`a.ts`** is the file to edit.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Which file?')

  const text = Locator('.ClaudeAssistantText')
  const bold = text.locator('strong')
  const inlineCode = text.locator('strong .ClaudeInlineCode')
  // Inline code inside bold text renders as code, without literal backticks.
  await expect(inlineCode).toHaveText('a.ts')
  await expect(bold).toHaveText('a.ts')
}
