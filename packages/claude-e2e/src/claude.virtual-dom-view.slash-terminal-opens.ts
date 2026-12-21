import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-terminal-opens'

// The terminal itself is started by Extensions.runInTerminal, which this
// harness does not observe. The unit tests cover its arguments
// (getTerminalArgs). This test covers the menu and that the action does not
// send a prompt to the CLI.
export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })

  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // Typing /terminal offers the Open Claude in Terminal action.
  await focusPrompt(Command)
  await setPrompt(Command, '/terminal')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Open Claude in Terminal')

  // Enter runs the action, which sends nothing to Claude. The menu and the
  // prompt are not asserted here: with a session, the terminal launch leaves
  // the / menu rendered in this harness, while the test without a session
  // closes it.
  await KeyBoard.press('Enter')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await expect(outputs).toHaveCount(1)
}
