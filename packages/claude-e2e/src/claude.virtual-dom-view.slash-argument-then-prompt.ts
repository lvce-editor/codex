import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-argument-then-prompt'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '<model>')],
  })

  const input = Locator('.ClaudeInput')
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  await focusPrompt(Command)
  await setPrompt(Command, '/model haiku')
  await KeyBoard.press('Enter')
  await expect(outputs).toHaveText('Mock Claude received: /model haiku')
  await expect(input).toHaveValue('')

  // The next prompt is received alone, without a leftover `/model ` prefix. The
  // chosen model starts a new CLI process that resumes the session, and the
  // Model button shows the model that the CLI answers with, with its version.
  await focusPrompt(Command)
  await setPrompt(Command, 'hello')
  await KeyBoard.press('Enter')
  await expect(secondOutput).toHaveText('[resumed mock-session-1] Mock Claude received: hello')
  await expect(input).toHaveValue('')
  await expect(modelButtonLabel).toHaveText('Haiku 5.5')
}
