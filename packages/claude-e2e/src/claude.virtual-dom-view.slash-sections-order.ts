import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-sections-order'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('compact', 'Free up context by summarizing the conversation so far')],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const sections = Locator('.ClaudeSlashSection')
  const firstSection = sections.nth(0)
  const secondSection = sections.nth(1)
  const thirdSection = sections.nth(2)
  const fourthSection = sections.nth(3)
  const fifthSection = sections.nth(4)
  const sixthSection = sections.nth(5)
  const seventhSection = sections.nth(6)
  const lastSection = sections.nth(7)
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const attachDescription = Locator('[name="slash:attachFile"] .ClaudeSlashItemDescription')
  const rewindDescription = Locator('[name="slash:rewind"] .ClaudeSlashItemDescription')

  // Like in the Claude Code VS Code extension, the sections are Context,
  // Session, Model, Customize, Settings, Account, Support and Slash commands.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(sections).toHaveCount(8)
  await expect(firstSection).toHaveText('Context')
  await expect(secondSection).toHaveText('Session')
  await expect(thirdSection).toHaveText('Model')
  await expect(fourthSection).toHaveText('Customize')
  await expect(fifthSection).toHaveText('Settings')
  await expect(sixthSection).toHaveText('Account')
  await expect(seventhSection).toHaveText('Support')
  await expect(lastSection).toHaveText('Slash commands')

  // The labels have no ellipsis and the descriptions are short.
  await expect(selected).toHaveText('Attach file')
  await expect(attachDescription).toHaveCount(0)
  await expect(rewindDescription).toHaveText('Code and conversation')
}
