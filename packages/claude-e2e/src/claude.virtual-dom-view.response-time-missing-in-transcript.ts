import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.response-time-missing-in-transcript'

// cspell:ignore Sidechain

// A saved session whose lines have no timestamp, like a transcript from before
// the times were saved. The turn shows no time, and never "Invalid Date".
const prompt = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content, role: 'user' },
  parentUuid: null,
  type: 'user',
  uuid: 'p1',
})

const reply = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content: [{ text: content, type: 'text' }], id: 'message-a1', role: 'assistant' },
  parentUuid: 'p1',
  type: 'assistant',
  uuid: 'a1',
})

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: [prompt('Why does login fail sometimes?'), reply('The login bug was a missing await in auth.js.')],
        sessionId: 'login-session',
      },
    ],
  })
  const outputs = Locator('.ClaudeAssistantText')
  const times = Locator('.ClaudeMessageTime')

  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:login-session')
  await expect(outputs).toHaveText('The login bug was a missing await in auth.js.')
  // No time element is rendered at all, so no "Invalid Date" can be shown.
  await expect(times).toHaveCount(0)
}
