import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-image-no-alt'

const reply = 'Preview: ![](https://example.com/a/image.png)'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the preview')

  const text = Locator('.ClaudeAssistantText')
  const chip = text.locator('.ClaudeMarkdownImageChip')
  const img = text.locator('img')
  await expect(chip).toHaveText('image.png')
  await expect(img).toHaveCount(0)
}
