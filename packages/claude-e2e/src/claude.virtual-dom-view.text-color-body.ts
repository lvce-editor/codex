import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.text-color-body'

const reply = ['The tests pass.', '', '- first item', '', '| Name |', '| --- |', '| main.ts |'].join('\n')

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  // An earlier test on the same page can leave another color theme active.
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Run the tests')

  const text = Locator('.ClaudeAssistantText')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  const listItem = text.locator('.ClaudeMarkdownList li')
  const cell = text.locator('table.ClaudeMarkdownTable td')
  await expect(paragraph).toHaveText('The tests pass.')
  await expect(listItem).toHaveText('first item')
  await expect(cell).toHaveText('main.ts')
  // Body text, lists and tables have the foreground of the theme: the
  // workbench foreground #9ca2a0 of the Slime theme.
  const foreground = 'rgb(156, 162, 160)'
  await expect(paragraph).toHaveCSS('color', foreground)
  await expect(listItem).toHaveCSS('color', foreground)
  await expect(cell).toHaveCSS('color', foreground)
}
