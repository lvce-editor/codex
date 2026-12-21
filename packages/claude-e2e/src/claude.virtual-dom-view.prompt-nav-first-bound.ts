import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, expectTurnAtTop, longSessionLines, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-nav-first-bound'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: longSessionLines(3, 30),
        sessionId: 'prompt-nav-bound-session',
      },
    ],
  })

  const userMessages = Locator('.ClaudeUserMessage')
  const errorMessage = Locator('.ClaudeErrorMessage')
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:prompt-nav-bound-session')
  await expect(userMessages).toHaveCount(3)
  await Command.executeExtensionCommand('claude.focusInput')

  // Up to the first prompt.
  await Command.executeExtensionCommand('claude.goToPreviousPrompt')
  await expectTurnAtTop(Command, expect, Locator, 2)
  await Command.executeExtensionCommand('claude.goToPreviousPrompt')
  await expectTurnAtTop(Command, expect, Locator, 1)
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expectTurnAtTop(Command, expect, Locator, 0)

  // Moving down and up again still works from there.
  await KeyBoard.press('Control+Alt+ArrowDown')
  await expectTurnAtTop(Command, expect, Locator, 1)
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expectTurnAtTop(Command, expect, Locator, 0)

  // There is no prompt before the first one: the transcript stays at it,
  // without an error. This press changes nothing that a check could wait
  // for, so it comes last: keys that are pressed quickly one after the other
  // can be handled in a different order.
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expectTurnAtTop(Command, expect, Locator, 0)
  await expect(userMessages).toHaveCount(3)
  await expect(errorMessage).toHaveCount(0)
}
