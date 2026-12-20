import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.settings-escape-stops'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({
    'claude.escapeStopsClaude': false,
  })
  try {
    await useMockDataAndShowClaude(Command, {
      chunks: ['Working on it'],
      hang: true,
    })
    const output = Locator('.ClaudeAssistantText')
    const status = Locator('.ClaudeRunStatus')
    const stop = Locator('.ClaudeStopButton')
    const send = Locator('.ClaudeSubmitButton')
    const bookmark = Locator('.ClaudeBookmarkButton')
    await submitPrompt(Command, 'Long task')
    await expect(output).toHaveText('Working on it')
    await expect(status).toHaveClass('ClaudeRunStatusRunning')

    // With claude.escapeStopsClaude off, only the Stop button stops Claude.
    await focusPrompt(Command)
    await KeyBoard.press('Escape')
    // The view handles events in order, so once the bookmark button reacts,
    // the Escape key was handled too.
    await clickButton(Command, 'toggleBookmark')
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
    await expect(status).toHaveClass('ClaudeRunStatusRunning')
    await expect(stop).toBeVisible()
    await clickButton(Command, 'toggleBookmark')

    // By default, Escape stops Claude while it works.
    await Settings.update({
      'claude.escapeStopsClaude': true,
    })
    await focusPrompt(Command)
    await KeyBoard.press('Escape')
    await expect(status).toHaveText('Stopped')
    await expect(send).toBeVisible()
  } finally {
    await Settings.update({
      'claude.escapeStopsClaude': true,
    })
  }
}
