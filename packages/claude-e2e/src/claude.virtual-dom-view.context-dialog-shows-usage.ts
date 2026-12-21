// cspell:ignore autocompact

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusPrompt,
  mockContextUsage,
  setPrompt,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-dialog-shows-usage'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    contextUsage: mockContextUsage,
    events: [...textEvents('Hello! How can I help?'), successResult('Hello! How can I help?')],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const dialog = Locator('.ClaudeContextDialog')
  const title = Locator('.ClaudeContextDialogTitle')
  const model = Locator('.ClaudeContextModel')
  const total = Locator('.ClaudeContextTotal')
  const compact = Locator('.ClaudeContextCompact')
  const bar = Locator('.ClaudeContextBar')
  const segments = Locator('.ClaudeContextBarSegment')
  const rows = Locator('.ClaudeContextRow')
  const names = Locator('.ClaudeContextCategoryName')
  const tokens = Locator('.ClaudeContextTokensText')
  const percents = Locator('.ClaudeContextPercentText')
  const firstName = names.nth(0)
  const firstTokens = tokens.nth(0)
  const firstPercent = percents.nth(0)
  const messagesName = names.nth(4)
  const messagesTokens = tokens.nth(4)
  const freeName = names.nth(5)
  const freeTokens = tokens.nth(5)
  const freePercent = percents.nth(5)
  const bufferName = names.nth(6)
  const bufferTokens = tokens.nth(6)
  const empty = Locator('.ClaudeContextEmpty')
  const error = Locator('.ClaudeContextError')
  const userMessages = Locator('.ClaudeUserMessage')
  const assistantMessages = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'Say hello.')
  await expect(assistantMessages).toHaveCount(1)

  // Typing /context offers the Context window action.
  await focusPrompt(Command)
  await setPrompt(Command, '/context')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Context window')

  // Enter opens the Context usage dialog instead of printing the long tables
  // of the CLI into the chat.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('Context usage')

  // Like the Claude Code VS Code extension: the model, the used and total
  // tokens, a colored bar and a table of the categories.
  await expect(model).toHaveText('Opus 5.5')
  await expect(total).toHaveText('36.1k / 400k tokens (9%)')
  await expect(compact).toHaveText('Compact')
  await expect(bar).toBeVisible()
  // The deferred tools are not in the context window.
  await expect(segments).toHaveCount(7)
  await expect(rows).toHaveCount(8)
  await expect(firstName).toHaveText('System prompt')
  await expect(firstTokens).toHaveText('3.4k')
  await expect(firstPercent).toHaveText('0.8%')
  await expect(messagesName).toHaveText('Messages')
  await expect(messagesTokens).toHaveText('4.1k')
  // The free space and the buffer for automatic compaction come last.
  await expect(freeName).toHaveText('Free space')
  await expect(freeTokens).toHaveText('330.9k')
  await expect(freePercent).toHaveText('82.7%')
  await expect(bufferName).toHaveText('Autocompact buffer')
  await expect(bufferTokens).toHaveText('33.0k')
  await expect(empty).toHaveCount(0)
  await expect(error).toHaveCount(0)
  // Nothing was sent to Claude.
  await expect(userMessages).toHaveCount(1)

  // Escape closes the dialog.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)

  // Sending /context opens the dialog too, and the close button closes it.
  await focusPrompt(Command)
  await setPrompt(Command, '/context')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(total).toHaveText('36.1k / 400k tokens (9%)')
  await clickButton(Command, 'closeContextDialog')
  await expect(dialog).toHaveCount(0)
  await expect(userMessages).toHaveCount(1)
}
