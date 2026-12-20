import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.text-color-light-theme'

const reply = ['## Summary', 'The tests pass.', '', '```', 'npm test', '```'].join('\n')

export const test: Test = async ({ ColorTheme, Command, expect, Locator }) => {
  // Ayu is the light theme of the built-in themes: its side bar is #f8f9fa.
  await ColorTheme.setColorTheme('ayu')
  try {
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

    // In a light theme, body text is dark: the workbench foreground #8a9199 of
    // the theme instead of a light grey. Headings, prompts and code take the
    // stronger, even darker, active tab foreground #5c6166 of the theme.
    const body = 'rgb(138, 145, 153)'
    const strong = 'rgb(92, 97, 102)'
    await expect(paragraph).toHaveCSS('color', body)
    await expect(heading).toHaveCSS('color', strong)
    await expect(prompt).toHaveCSS('color', strong)
    await expect(codeBlock).toHaveCSS('color', strong)
    // Secondary text is the theme foreground at 70% opacity,
    // rgba(138, 145, 153, 0.7), not the light grey of the dark Slime theme.
    await expect(answerTime).toHaveCSS('color', 'color(srgb 0.541176 0.568627 0.6 / 0.7)')
  } finally {
    await ColorTheme.setColorTheme('slime')
  }
}
