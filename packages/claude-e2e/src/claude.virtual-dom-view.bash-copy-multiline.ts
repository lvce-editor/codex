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

export const name = 'claude.virtual-dom-view.bash-copy-multiline'

// A command with several lines, indentation, an empty line and a line longer
// than the row, which the row truncates.
const command = ['cat <<EOF > notes.txt', '  indented line', '', `echo ${'0123456789'.repeat(12)}`, 'EOF'].join('\n')

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Writing the notes.'),
      ...toolUseEvents('tool-1', 'Bash', { command }),
      toolResultEvent('tool-1', ''),
      ...textEvents('Done.', 'mock-message-2'),
      successResult('Done.'),
    ],
  })

  await submitPrompt(Command, 'Write the notes')

  const copy = Locator('.ClaudeToolCall .ClaudeBashCopyButton')
  await expect(copy).toHaveAttribute('name', 'copyCommand:tool-1')

  await clickButton(Command, 'copyCommand:tool-1')

  // The whole command is copied unchanged, with all of its lines.
  await ClipBoard.shouldHaveText(command)
}
