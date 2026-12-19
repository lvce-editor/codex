import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, longSessionLines, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.show-older-messages'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A long chat that the Claude CLI saved earlier, with 45 turns.
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: longSessionLines(45),
        sessionId: 'long-session-older',
      },
    ],
  })

  const history = Locator('.ClaudeHistory')
  const userMessages = Locator('.ClaudeUserMessage')
  const firstUserMessage = userMessages.nth(0)
  const lastUserMessage = userMessages.nth(19)
  const showOlder = Locator('.ClaudeShowOlderMessages')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(45)

  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:long-session-older')
  await expect(history).toHaveCount(0)

  // Like the Claude Code VS Code extension, the chat shows its latest turns
  // below a Show older messages button.
  await expect(userMessages).toHaveCount(20)
  await expect(firstUserMessage).toHaveText('Question 26')
  await expect(lastUserMessage).toHaveText('Question 45')
  await expect(showOlder).toBeVisible()
  await expect(showOlder).toHaveText('Show older messages')

  // Each click shows up to 20 older turns.
  await clickButton(Command, 'showOlderMessages')
  await expect(userMessages).toHaveCount(40)
  await expect(firstUserMessage).toHaveText('Question 6')
  await expect(showOlder).toBeVisible()

  await clickButton(Command, 'showOlderMessages')
  await expect(userMessages).toHaveCount(45)
  await expect(firstUserMessage).toHaveText('Question 1')
  await expect(showOlder).toHaveCount(0)

  // A follow-up prompt is added below all turns.
  await submitPrompt(Command, 'One more')
  await expect(userMessages).toHaveCount(46)
  await expect(followUpOutput).toHaveText('[resumed long-session-older] Mock Claude received: One more')
  await expect(firstUserMessage).toHaveText('Question 1')
}
