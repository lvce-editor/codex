import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.empty-prompt-validation'

// A blank prompt is not sent and shows no error, like the Claude Code VS Code
// extension. The command still runs here, so the guard in submit is tested too.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  await submitPrompt(Command, ' '.repeat(3))

  const error = Locator('.ClaudeComposer .ClaudeErrorMessage')
  const entries = Locator('.ClaudeEntry')
  const send = Locator('.ClaudeSendButton')
  await expect(error).toHaveCount(0)
  await expect(entries).toHaveCount(0)
  await expect(send).toHaveJSProperty('disabled', true)
}
