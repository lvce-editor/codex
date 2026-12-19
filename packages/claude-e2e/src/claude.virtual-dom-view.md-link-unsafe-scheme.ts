import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-link-unsafe-scheme'

const reply = 'Run [x](javascript:alert(1)) now.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Run the snippet')

  // Only the label is shown, and it is not a link.
  const text = Locator('.ClaudeAssistantText')
  await expect(text).toContainText('Run x now.')
  const links = text.locator('.ClaudeMarkdownLink')
  await expect(links).toHaveCount(0)

  // Even a crafted click on the link name must not open the scheme.
  await clickButton(Command, 'link:javascript:alert(1)')
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)
}
