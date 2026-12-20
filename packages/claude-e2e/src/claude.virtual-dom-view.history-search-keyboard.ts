import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusHistorySearch, searchableSessions, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // TEMPORARY DIAGNOSTIC: records what each step shows instead of stopping at the first failure.
  const log: string[] = []
  const start = Date.now()
  const check = async (label: string, run: () => Promise<void>): Promise<void> => {
    try {
      await run()
      log.push(`${Date.now() - start}ms ${label}: ok`)
    } catch (error) {
      log.push(`${Date.now() - start}ms ${label}: ${String(error)}`)
    }
  }
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const selected = Locator('.ClaudeHistoryItemSelected .ClaudeHistoryItemTitle')
  const titles = Locator('.ClaudeHistoryItemTitle')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)
  const roots = Locator('.ClaudeRoot')
  const searchInput = Locator('.ClaudeHistorySearch')
  const title0 = titles.nth(0)
  const title1 = titles.nth(1)
  const title2 = titles.nth(2)

  await check('roots=1', () => expect(roots).toHaveCount(1))
  await check('history closed before toggle', () => expect(history).toHaveCount(0))
  await clickButton(Command, 'toggleHistory')
  await focusHistorySearch(Command)
  await check('open selected Fix', () => expect(selected).toHaveText('Fix flaky login'))
  await check('titles=3', () => expect(titles).toHaveCount(3))
  await check('title0 Fix', () => expect(title0).toHaveText('Fix flaky login'))
  await check('title1 README', () => expect(title1).toHaveText('README outline'))
  await check('title2 Sum', () => expect(title2).toHaveText('Sum an array'))
  await check('search focused', () => expect(searchInput).toBeFocused())

  await KeyBoard.press('ArrowDown')
  await check('down1 README', () => expect(selected).toHaveText('README outline'))
  await check('down1 titles=3', () => expect(titles).toHaveCount(3))
  await KeyBoard.press('ArrowDown')
  await check('down2 Sum', () => expect(selected).toHaveText('Sum an array'))
  await KeyBoard.press('ArrowUp')
  await check('up README', () => expect(selected).toHaveText('README outline'))
  await check('up README again', () => expect(selected).toHaveText('README outline'))
  await check('up titles=3', () => expect(titles).toHaveCount(3))
  await check('up title1 README', () => expect(title1).toHaveText('README outline'))
  await KeyBoard.press('ArrowDown')
  await check('down3 Sum', () => expect(selected).toHaveText('Sum an array'))
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('Enter')
  await check('history closed', () => expect(history).toHaveCount(0))
  await check('resumed Sum', () => expect(userMessages).toHaveText('Sum an array'))
  await check('output Sum', () => expect(outputs).toHaveText('It adds the numbers.'))
  await submitPrompt(Command, 'Follow-up')
  await check('outputs=2', () => expect(outputs).toHaveCount(2))
  await check('follow-up', () => expect(followUpOutput).toHaveText('[resumed search-sum] Mock Claude received: Follow-up'))
  if (log.some((line) => !line.endsWith(': ok'))) {
    throw new Error(`DIAG ${log.join(' | ')}`)
  }
}
