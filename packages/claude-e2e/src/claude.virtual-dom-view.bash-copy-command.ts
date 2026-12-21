import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bash-copy-command'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Counting the commits.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'git log -5 --format=%s', description: 'Count commits' }),
      toolResultEvent('tool-1', 'abc123 first\ndef456 second'),
      ...textEvents('There are two commits.', 'mock-message-2'),
      successResult('There are two commits.'),
    ],
  })

  await submitPrompt(Command, 'Count the commits')

  // The header of the Bash row has a Copy command button.
  const copy = Locator('.ClaudeToolCall .ClaudeToolHeader .ClaudeBashCopyButton')
  await expect(copy).toHaveCount(1)
  await expect(copy).toHaveAttribute('title', 'Copy command')
  await expect(copy).toHaveAttribute('aria-label', 'Copy command')
  await expect(copy).toHaveAttribute('name', 'copyCommand:tool-1')

  await clickButton(Command, 'copyCommand:tool-1')

  // The command is copied, not the description or the output.
  await ClipBoard.shouldHaveText('git log -5 --format=%s')
}
