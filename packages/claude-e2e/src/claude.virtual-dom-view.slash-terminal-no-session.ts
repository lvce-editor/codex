import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-terminal-no-session'

// Before any prompt the chat has no session, so the terminal starts a new CLI
// session (no --resume). The arguments are covered by the unit tests of
// getTerminalArgs, because this harness does not observe the terminal.
export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const emptyTitle = Locator('.ClaudeEmptyTitle')

  await focusPrompt(Command)
  await setPrompt(Command, '/terminal')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('Open Claude in Terminal')

  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(emptyTitle).toBeVisible()
  await expect(outputs).toHaveCount(0)
}
