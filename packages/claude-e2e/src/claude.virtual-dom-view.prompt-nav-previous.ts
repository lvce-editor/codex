import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  checkTranscriptAtBottom,
  clickButton,
  expectTurnAtTop,
  longSessionLines,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-nav-previous'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // A long chat whose turns are each taller than the view.
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: longSessionLines(6, 30),
        sessionId: 'prompt-nav-session',
      },
    ],
  })

  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const lastOutput = outputs.nth(5)
  const input = Locator('.ClaudeInput')
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:prompt-nav-session')
  await expect(userMessages).toHaveCount(6)
  await expect(lastOutput).toContainText('Answer 6.')

  // The chat opens at its last line.
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()

  // Like Ctrl+Alt+Up in the Claude Code VS Code extension, the first move up
  // goes to the last prompt: its turn starts at the top of the view.
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expectTurnAtTop(Command, expect, Locator, 5)
  await expect(jump).toBeVisible()

  // The next move goes to the prompt before it.
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expectTurnAtTop(Command, expect, Locator, 4)

  // Ctrl+Alt+Down goes back to the last prompt.
  await KeyBoard.press('Control+Alt+ArrowDown')
  await expectTurnAtTop(Command, expect, Locator, 5)
}
