import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.text-color-heading'

const reply = ['## Summary', 'The tests pass.', '', '```', 'npm test', '```'].join('\n')

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  // An earlier test on the same page can leave another color theme active.
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Run the tests')

  const text = Locator('.ClaudeAssistantText')
  const heading = text.locator('.ClaudeMarkdownHeading')
  const paragraph = text.locator('.ClaudeMarkdownParagraph')
  const codeBlock = text.locator('pre.ClaudeCodeBlock')
  const prompt = Locator('.ClaudeUserMessageText')
  const answerTime = Locator('.ClaudeMessageTimeAnswer')
  await expect(heading).toHaveText('Summary')
  await expect(paragraph).toHaveText('The tests pass.')
  await expect(codeBlock).toHaveText('npm test')
  await expect(prompt).toHaveText('Run the tests')
  await expect(answerTime).toBeVisible()

  // Like the Claude Code VS Code extension, headings, prompts and code are
  // brighter than body text: the Slime theme's active tab foreground instead
  // of its workbench foreground.
  const body = 'rgb(156, 162, 160)'
  const strong = 'rgb(255, 255, 255)'
  await expect(paragraph).toHaveCSS('color', body)
  await expect(heading).toHaveCSS('color', strong)
  await expect(prompt).toHaveCSS('color', strong)
  await expect(codeBlock).toHaveCSS('color', strong)
  // Secondary text, such as the time of an answer, is dimmer than body text:
  // the workbench foreground at 70% opacity, rgba(156, 162, 160, 0.7), which
  // the browser gives as a color() value since it is derived from the theme.
  await expect(answerTime).toHaveCSS('color', 'color(srgb 0.611765 0.635294 0.627451 / 0.7)')
}
