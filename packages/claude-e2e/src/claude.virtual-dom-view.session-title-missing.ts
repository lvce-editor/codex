import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-missing'

// cspell:ignore Sidechain

export const test: Test = async ({ Command, expect, Locator }) => {
  // The mock CLI generates no title for its sessions.
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: [
          {
            isSidechain: false,
            message: { content: 'Explain the build', role: 'user' },
            parentUuid: null,
            type: 'user',
            uuid: 'p1',
          },
        ],
        sessionId: 'untitled-session',
      },
    ],
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')

  // The first line of the first prompt is used, also while Claude works.
  await submitPrompt(Command, 'Fix the build\nand run the tests')
  await expect(title).toHaveText('Fix the build')
  await expect(outputs).toContainText('Mock Claude received: Fix the build')
  await expect(title).toHaveText('Fix the build')

  // Later prompts do not change it.
  await submitPrompt(Command, 'Now deploy it')
  await expect(outputs).toHaveCount(2)
  await expect(title).toHaveText('Fix the build')

  // A saved session without a title shows its first prompt.
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:session:untitled-session')
  await expect(outputs).toHaveCount(0)
  await expect(title).toHaveText('Explain the build')
}
