import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-argument-cli-error'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '<model>')],
    turns: [{ chunks: [], exitCode: 1, prompt: '/model zzz', stderr: "There's an issue with the selected model (zzz)." }],
  })

  const input = Locator('.ClaudeInput')
  const error = Locator('.ClaudeEntry .ClaudeErrorMessage')
  const stderr = Locator('.ClaudeErrorStderr')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  // The error of the CLI for the argument is shown, the prompt is empty, and the
  // model that the argument named is not chosen.
  await focusPrompt(Command)
  await setPrompt(Command, '/model zzz')
  await KeyBoard.press('Enter')
  await expect(error).toHaveText('Claude Code process exited with code 1.')
  await expect(stderr).toHaveText("There's an issue with the selected model (zzz).")
  await expect(input).toHaveValue('')
  await expect(modelButtonLabel).toHaveText('Default')
}
