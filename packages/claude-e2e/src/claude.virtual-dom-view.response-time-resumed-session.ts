import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-time-resumed-session'

// cspell:ignore Sidechain

// A saved session of the Claude CLI in the transcript format of claude 2.1.
// The prompt and the reply have fixed timestamps, so the resumed session shows
// those times and not the time of the resume.
const prompt = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content, role: 'user' },
  parentUuid: null,
  timestamp: '2026-12-18T15:38:00.000Z',
  type: 'user',
  uuid: 'p1',
})

const reply = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content: [{ text: content, type: 'text' }], id: 'message-a1', role: 'assistant' },
  parentUuid: 'p1',
  timestamp: '2026-12-18T15:38:01.000Z',
  type: 'assistant',
  uuid: 'a1',
})

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: [
          prompt('Why does login fail sometimes?'),
          { aiTitle: 'Fix flaky login', sessionId: 'login-session', type: 'ai-title' },
          reply('The login bug was a missing await in auth.js.'),
        ],
        sessionId: 'login-session',
      },
    ],
  })
  const promptTimes = Locator('.ClaudeMessageTimePrompt')
  const answerTimes = Locator('.ClaudeMessageTimeAnswer')
  const outputs = Locator('.ClaudeAssistantText')

  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:login-session')
  await expect(outputs).toHaveText('The login bug was a missing await in auth.js.')

  // The times are formatted in the same way as the view formats them.
  const expected = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date('2026-12-18T15:38:00.000Z'))
  const firstPromptTime = promptTimes.nth(0)
  const firstAnswerTime = answerTimes.nth(0)
  await expect(promptTimes).toHaveCount(1)
  await expect(firstPromptTime).toHaveText(expected)
  await expect(answerTimes).toHaveCount(1)
  await expect(firstAnswerTime).toHaveText(expected)
}
