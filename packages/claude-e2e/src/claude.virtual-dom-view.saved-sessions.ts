import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.saved-sessions'

// cspell:ignore Sidechain

// Sessions that the Claude CLI saved in ~/.claude/projects, for example on the
// remote host of a remote-ssh workspace, in the transcript format of claude
// 2.1.
const prompt = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content, role: 'user' },
  parentUuid: null,
  timestamp: '2026-12-01T10:00:00.000Z',
  type: 'user',
  uuid: 'p1',
})

const reply = (uuid: string, parentUuid: string, content: readonly unknown[]): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content, id: `message-${uuid}`, role: 'assistant' },
  parentUuid,
  timestamp: '2026-12-01T10:00:01.000Z',
  type: 'assistant',
  uuid,
})

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 2 * 3_600_000,
        lines: [
          prompt('List the files'),
          reply('a1', 'p1', [
            {
              id: 'tool-1',
              input: { command: 'ls', description: 'List files' },
              name: 'Bash',
              type: 'tool_use',
            },
          ]),
          {
            message: {
              content: [
                {
                  content: 'README.md',
                  tool_use_id: 'tool-1',
                  type: 'tool_result',
                },
              ],
              role: 'user',
            },
            parentUuid: 'a1',
            type: 'user',
            uuid: 'r1',
          },
          reply('a2', 'r1', [{ text: 'There is a README.', type: 'text' }]),
          { aiTitle: 'Remote files', type: 'ai-title' },
        ],
        sessionId: 'remote-session-1',
      },
      {
        ageMs: 5 * 60_000,
        lines: [prompt('Explain the build'), reply('a1', 'p1', [{ text: 'It uses esbuild.', type: 'text' }])],
        sessionId: 'remote-session-2',
      },
    ],
  })
  const history = Locator('.ClaudeHistory')
  const historyItems = Locator('.ClaudeHistoryItem')
  const titles = Locator('.ClaudeHistoryItemTitle')
  const times = Locator('.ClaudeHistoryItemTime')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const toolName = Locator('.ClaudeToolCall .ClaudeToolName')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const lastTitle = titles.nth(0)
  const lastSecondTitle = titles.nth(1)
  // The open chat, which is empty, is listed first.
  const firstTitle = titles.nth(1)
  const secondTitle = titles.nth(2)
  const firstTime = times.nth(1)
  const secondTime = times.nth(2)
  const followUpOutput = outputs.nth(1)

  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(3)
  await expect(firstTitle).toHaveText('Explain the build')
  await expect(firstTime).toHaveText('5m')
  await expect(secondTitle).toHaveText('Remote files')
  await expect(secondTime).toHaveText('2h')

  await clickButton(Command, 'history:session:remote-session-1')
  await expect(history).toHaveCount(0)
  await expect(userMessages).toHaveText('List the files')
  await expect(toolName).toHaveText('Bash')
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText('README.md')
  await expect(outputs).toHaveText('There is a README.')

  // A follow-up prompt continues the saved session.
  await submitPrompt(Command, 'Show it')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[resumed remote-session-1] Mock Claude received: Show it')

  // The opened session is listed once, as a chat of the view, with the title
  // that the Claude CLI gave it.
  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
  await expect(lastTitle).toHaveText('Remote files')
  await expect(lastSecondTitle).toHaveText('Explain the build')
}
