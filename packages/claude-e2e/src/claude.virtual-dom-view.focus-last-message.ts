import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, longSessionLines, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-last-message'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: longSessionLines(3),
        sessionId: 'focus-last-message-session',
      },
    ],
  })
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:focus-last-message-session')

  const answers = Locator('.ClaudeTimeline')
  const lastAnswer = answers.nth(2)
  const input = Locator('.ClaudeInput')
  await expect(answers).toHaveCount(3)
  await expect(lastAnswer).toContainText('Answer 3.')

  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()

  // Like Focus Last Message in the Claude Code VS Code extension, the command
  // focuses the answer of the latest turn.
  await Command.executeExtensionCommand('claude.focusLastMessage')
  await expect(lastAnswer).toBeFocused()
}
