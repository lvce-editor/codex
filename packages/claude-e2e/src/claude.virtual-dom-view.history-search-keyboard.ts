import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusHistorySearch, searchableSessions, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // TEMP flaky diagnostics
  try {
    await runTest({ Command, expect, KeyBoard, Locator } as never)
  } catch (error) {
    let trace: unknown
    try {
      trace = ((await Command.executeExtensionCommand('claude.debugTrace')) as unknown[]).slice(-200)
    } catch (traceError) {
      trace = String(traceError)
    }
    throw new Error(`${error instanceof Error ? error.message : String(error)}\nTRACE ${JSON.stringify(trace)}`)
  }
}

const runTest: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const selected = Locator('.ClaudeHistoryItemSelected .ClaudeHistoryItemTitle')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)

  await clickButton(Command, 'toggleHistory')
  await focusHistorySearch(Command)
  // The first session is highlighted when the history opens.
  await expect(selected).toHaveText('Fix flaky login')

  // The arrow keys move the highlight and stop at the last session.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('README outline')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Sum an array')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Sum an array')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('README outline')

  // Enter resumes the highlighted session and closes the history.
  await KeyBoard.press('Enter')
  await expect(history).toHaveCount(0)
  await expect(userMessages).toHaveText('README outline')
  await expect(outputs).toHaveText('It has an outline.')

  // A follow-up prompt resumes the Claude session of that saved session.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[resumed search-outline] Mock Claude received: Follow-up')
}
