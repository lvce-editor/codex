import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.code-block-no-language'

const answer = 'Plain output:\n\n```\nplain text\n```'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(answer), successResult(answer)],
  })

  await submitPrompt(Command, 'Show a block without language')

  const codeBlock = Locator('.ClaudeAssistantText .ClaudeCodeBlockFrame')
  const code = codeBlock.locator('pre.ClaudeCodeBlock')
  const label = codeBlock.locator('.ClaudeCodeBlockLanguage')
  const copyButton = codeBlock.locator('.ClaudeCodeBlockCopyButton')
  await expect(code).toHaveText('plain text')
  // Without a language there is no label, but the copy button is still there.
  await expect(label).toHaveCount(0)
  await expect(copyButton).toHaveCount(1)

  await clickButton(Command, 'copyCodeBlock:run-1:0:0')
  await ClipBoard.shouldHaveText('plain text')
}
