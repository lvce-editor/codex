import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-model-argument'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '<model>')],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeModelMenu')
  const outputs = Locator('.ClaudeAssistantText')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  // `/model haiku` is sent to the CLI exactly as typed, and no Model menu opens.
  await focusPrompt(Command)
  await setPrompt(Command, '/model haiku')
  await KeyBoard.press('Enter')
  await expect(outputs).toHaveText('Mock Claude received: /model haiku')
  await expect(input).toHaveValue('')
  await expect(menu).toHaveCount(0)
  // The completed command chooses the model, so the Model button shows it.
  await expect(modelButtonLabel).toHaveText('Haiku')
}
