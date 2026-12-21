import type { Test } from '@lvce-editor/test-with-playwright'
import { clickButton, setPrompt, useMockDataAndShowCodex } from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.composer-send'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  await setPrompt(Command, 'Create a hello world page')
  await clickButton(Command, 'submitPrompt')

  const message = Locator('.CodexTranscriptText')
  const status = Locator('.CodexStatus')
  await expect(message).toHaveText('Create a hello world page')
  await expect(status).toHaveText('In progress')
}
