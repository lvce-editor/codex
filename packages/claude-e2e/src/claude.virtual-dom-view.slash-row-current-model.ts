import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, mockInitializeModels, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-row-current-model'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { models: mockInitializeModels })

  const menu = Locator('.ClaudeSlashMenu')
  const switchModelValue = Locator('#ClaudeSlashItem-switchModel .ClaudeSlashItemValue')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  // Like in the Claude Code VS Code extension, the Switch model row shows the
  // chosen model, named like the row of the Model menu.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(switchModelValue).toHaveText('Default (recommended)')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)

  // Another model chosen in the Model menu is shown with its version, also
  // for a typed query.
  await clickButton(Command, 'modelChoice:model:sonnet')
  await expect(modelButtonLabel).toHaveText('Sonnet 5.5')
  await setPrompt(Command, '/switch')
  await expect(switchModelValue).toHaveText('Sonnet 5.5')

  // Choosing the default model again, so the next tests start with it.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'modelChoice:model:default')
  await expect(modelButtonLabel).toHaveText('Opus 5.5')
  await setPrompt(Command, '/mod')
  await expect(switchModelValue).toHaveText('Default (recommended)')
}
