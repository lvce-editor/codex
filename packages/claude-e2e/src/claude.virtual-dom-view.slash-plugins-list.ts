import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-plugins-list'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    plugins: [
      { displayName: 'Privacy', enabled: true, id: 'cc-plugin-privacy@builtin', scope: 'user', summary: 'Blocks your email as a client ID' },
      { displayName: 'Plugin authoring', enabled: false, id: 'cc-plugin-plugin-authoring@builtin', scope: 'user', summary: '' },
    ],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const info = Locator('.ClaudeInfoMessage')
  const errorMessage = Locator('.ClaudeErrorMessage')

  // Typing /plugin offers Manage plugins, which replaces the CLI command.
  await focusPrompt(Command)
  await setPrompt(Command, '/plugin')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('Manage plugins')

  // Enter lists the installed plugins locally instead of sending /plugin to Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(info).toHaveText('Installed plugins: Privacy, Plugin authoring (disabled)')
  await expect(errorMessage).toHaveCount(0)
  await expect(outputs).toHaveCount(0)
}
