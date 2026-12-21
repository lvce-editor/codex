import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { rateLimitEvent, setPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.focus-after-send'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The turn shows a usage warning above the prompt.
  await useMockDataAndShowClaude(Command, {
    events: [
      rateLimitEvent({
        rateLimitType: 'seven_day',
        resetsAt: 1_800_000_000,
        status: 'allowed_warning',
        utilization: 0.77,
      }),
      ...textEvents('Hello back.'),
      successResult('Hello back.'),
    ],
  })
  const input = Locator('.ClaudeInput')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const warning = Locator('.ClaudeUsageWarning')

  // A real focus of the prompt, like a click into it.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await setPrompt(Command, 'Hello')
  await KeyBoard.press('Enter')
  await expect(output).toHaveText('Hello back.')
  await expect(status).toHaveText('')
  await expect(warning).toHaveCount(1)

  // Like the Claude Code VS Code extension, the prompt keeps the focus after
  // Enter, also when a warning appears above it, so the next prompt needs no
  // click.
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()

  // Keys go to the prompt: Up in the empty prompt recalls the sent prompt.
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Hello')
  await expect(input).toBeFocused()
}
