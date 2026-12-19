import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-resumed'

// cspell:ignore Sidechain

// A saved session of the Claude CLI in the transcript format of claude 2.1.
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
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)
  await expect(title).toHaveText('Claude Code')

  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:login-session')
  await expect(outputs).toHaveText('The login bug was a missing await in auth.js.')
  await expect(title).toHaveText('Fix flaky login')

  // A follow-up prompt continues the session and keeps its title.
  await submitPrompt(Command, 'Add a test for it')
  await expect(followUpOutput).toHaveText('[resumed login-session] Mock Claude received: Add a test for it')
  await expect(title).toHaveText('Fix flaky login')
}
