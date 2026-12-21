import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-plugins-error'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { pluginsError: 'Plugins are not available.' })

  const menu = Locator('.ClaudeSlashMenu')
  const outputs = Locator('.ClaudeAssistantText')
  const info = Locator('.ClaudeInfoMessage')
  const errorMessage = Locator('.ClaudeErrorMessage')

  await focusPrompt(Command)
  await setPrompt(Command, '/plugin')
  await expect(menu).toBeVisible()

  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(errorMessage).toHaveText('Plugins are not available.')
  await expect(info).toHaveCount(0)
  await expect(outputs).toHaveCount(0)
}
