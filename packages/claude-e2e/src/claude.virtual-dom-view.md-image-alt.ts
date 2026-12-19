import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.md-image-alt'

const reply = 'See ![diagram](https://x/y.png) for the layout.'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Show the diagram')

  const text = Locator('.ClaudeAssistantText')
  const chip = text.locator('.ClaudeMarkdownImageChip')
  const img = text.locator('img')
  await expect(chip).toHaveText('diagram')
  await expect(chip).toHaveAttribute('title', 'https://x/y.png')
  // The image must never be loaded, so no img element may be rendered.
  await expect(img).toHaveCount(0)
}
