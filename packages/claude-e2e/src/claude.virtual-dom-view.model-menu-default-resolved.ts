import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-default-resolved'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The CLI default resolves to Fable here, so the name differs from the built-in one.
  await useMockDataAndShowClaude(Command, {
    models: [
      {
        description: 'Fable 5.2 · For your toughest challenges',
        displayName: 'Default (recommended)',
        resolvedModel: 'claude-fable-5-2',
        value: 'default',
      },
      { description: 'For your toughest challenges', displayName: 'Fable 5.2', resolvedModel: 'claude-fable-5-2', value: 'fable' },
    ],
  })

  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const defaultItem = Locator('#ClaudeModelItem-model-default')

  // Before any prompt, the button and the Default row show the resolved model.
  await expect(modelButtonLabel).toHaveText('Fable 5.2')
  await clickButton(Command, 'toggleModelMenu')
  await expect(defaultItem).toHaveText('Default (recommended)Fable 5.2✓')
  await clickButton(Command, 'toggleModelMenu')
}
