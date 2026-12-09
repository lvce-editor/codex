import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  setPrompt,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.slash-model'

const models = [
  {
    defaultReasoningEffort: 'medium',
    description: 'Default mock model',
    displayName: 'Mock Codex',
    id: 'mock-codex',
    isDefault: true,
    model: 'mock-codex',
    supportedReasoningEfforts: [
      { description: 'Balanced', reasoningEffort: 'medium' },
      { description: 'Deeper', reasoningEffort: 'high' },
    ],
  },
  {
    defaultReasoningEffort: 'low',
    description: 'Small mock model',
    displayName: 'Mock Mini',
    id: 'mock-mini',
    isDefault: false,
    model: 'mock-mini',
    supportedReasoningEfforts: [
      { description: 'Fast', reasoningEffort: 'low' },
    ],
  },
]

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [], { models })
  const items = Locator('.CodexSlashItem')
  const checked = Locator(
    '.CodexSlashItem:has(.CodexSlashCheck) .CodexSlashLabel',
  )
  const label = Locator('.CodexModelLabel')

  await setPrompt(Command, '/model')
  await clickButton(Command, 'submitPrompt')
  await expect(items).toHaveCount(2)
  await expect(checked).toHaveText('Mock Codex')
  await clickButton(Command, 'slash:model:mock-mini')
  await expect(items).toHaveCount(0)
  await expect(label).toHaveText('Mock Mini Low')

  await clickButton(Command, 'openModelMenu')
  await expect(checked).toHaveText('Mock Mini')
  await clickButton(Command, 'slash:model:mock-codex')
  await setPrompt(Command, '/reasoning')
  await clickButton(Command, 'submitPrompt')
  await expect(items).toHaveCount(2)
  await clickButton(Command, 'slash:reasoning:high')
  await expect(label).toHaveText('Mock Codex High')
}
