import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.fast-mode-unsupported'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    defaultModel: 'claude-haiku-5-5',
    fastModeUnsupported: true,
  })

  const info = Locator('.ClaudeInfoMessage')
  const error = Locator('.ClaudeErrorMessage')
  const notice = Locator('.ClaudeNotice')
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)

  await submitPrompt(Command, '/fast')
  await expect(info).toHaveText('Fast mode is on.')

  // The CLI reports that the model has no fast mode: Claude still answers, at
  // standard speed, with a short notice and no error.
  await submitPrompt(Command, 'Say hello')
  await expect(outputs).toHaveText('Mock Claude received: Say hello')
  await expect(info).toHaveText('Fast mode is not available for Haiku 5.5. Claude answers at standard speed.')
  await expect(error).toHaveCount(0)
  await expect(notice).toHaveCount(0)

  // Without fast mode, the next prompt has no notice. This also turns fast
  // mode off for the next tests.
  await submitPrompt(Command, '/fast')
  await expect(info).toHaveText('Fast mode is off.')
  await submitPrompt(Command, 'Say hello again')
  await expect(outputs).toHaveCount(2)
  await expect(secondOutput).toContainText('Mock Claude received: Say hello again')
  await expect(info).toHaveCount(0)
  await expect(error).toHaveCount(0)
}
