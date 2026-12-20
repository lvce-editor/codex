import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-heading-size'

const reply = ['## Summary', 'The tests pass.'].join('\n')

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  // An earlier test on the same page can leave another color theme active.
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Summarize')

  const text = Locator('.ClaudeAssistantText')
  const heading = text.locator('.ClaudeMarkdownHeading')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  await expect(heading).toHaveText('Summary')
  await expect(paragraph).toHaveText('The tests pass.')
  // An H2 is 1.2 times the 13px body text and brighter than the body text
  // (the Slime theme's active tab foreground instead of its workbench foreground).
  await expect(paragraph).toHaveCSS('font-size', '13px')
  await expect(heading).toHaveCSS('font-size', '15.6px')
  await expect(paragraph).toHaveCSS('color', 'rgb(156, 162, 160)')
  await expect(heading).toHaveCSS('color', 'rgb(255, 255, 255)')
}
