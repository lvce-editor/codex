import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.submit-prompt'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Hello', ' from', '\nmock Claude'],
    delayMs: 20,
  })

  await submitPrompt(Command, 'Say hello')

  const userMessage = Locator('.ClaudeUserMessage')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const prompt = Locator('textarea[name="prompt"]')
  await expect(userMessage).toHaveText('Say hello')
  await expect(output).toHaveText('Hello from\nmock Claude')
  await expect(status).toHaveText('Done')
  await expect(prompt).toHaveValue('')
}
