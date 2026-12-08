import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  focusComposer,
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.composer-send-enter'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowCodex(Command, [])
  await focusComposer(Command)
  await setPrompt(Command, 'Explain the build')
  await KeyBoard.press('Enter')

  const message = Locator('.CodexTranscriptText')
  await expect(message).toHaveText('Explain the build')
}
