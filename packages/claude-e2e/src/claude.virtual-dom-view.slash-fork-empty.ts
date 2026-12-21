import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fork-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const info = Locator('.ClaudeInfoMessage')
  const input = Locator('.ClaudeInput')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')

  // The / menu offers Fork session for /fork.
  await focusPrompt(Command)
  await setPrompt(Command, '/fork')
  await expect(selected).toHaveText('Fork session')
  await KeyBoard.press('Enter')

  // An empty chat has nothing to fork: a notice, and no new chat.
  await expect(info).toHaveText('There is no conversation to fork yet.')
  await expect(input).toHaveValue('')
  await expect(userMessages).toHaveCount(0)
  await expect(outputs).toHaveCount(0)

  // Sending /fork does the same; it is not sent to the CLI.
  await submitPrompt(Command, 'First question')
  await expect(outputs).toHaveCount(1)
  await submitPrompt(Command, '/fork')
  await expect(info).toHaveText('Forked the conversation into a new chat.')
  await expect(userMessages).toHaveCount(1)
  await expect(outputs).toHaveCount(1)
}
