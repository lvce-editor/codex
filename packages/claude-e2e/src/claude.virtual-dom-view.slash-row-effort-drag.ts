// cspell:ignore xhigh

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, mockInitializeModels, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-row-effort-drag'

const pointer = (clientX: number, buttons: number): string =>
  ({ bubbles: true, button: 0, buttons, clientX, isPrimary: true, pointerId: 1, pointerType: 'mouse' }) as unknown as string

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { models: mockInitializeModels })

  const menu = Locator('.ClaudeSlashMenu')
  const lowStep = Locator('#ClaudeSlashEffort-effort-low')
  const filledSteps = Locator('#ClaudeSlashItem-effort .ClaudeModelEffortStepFilled')
  const effortValue = Locator('#ClaudeSlashItem-effort .ClaudeModelEffortValue')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  await focusPrompt(Command)
  await setPrompt(Command, '/effort')
  await expect(effortValue).toHaveText('(Default)')

  // A press on a step moves the slider there right away. The step keeps the
  // pointer, so the moves and the release go to it.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that drags the pointer
  await lowStep.dispatchEvent('pointerdown', pointer(100, 1))
  await expect(effortValue).toHaveText('(Low)')

  // Dragging to the right raises the effort one level for each step width
  // (14px steps with a 2px gap), and the menu stays open.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that drags the pointer
  await lowStep.dispatchEvent('pointermove', pointer(132, 1))
  await expect(effortValue).toHaveText('(High)')
  await expect(filledSteps).toHaveCount(4)
  await expect(modelButtonLabel).toHaveText('Opus 5.5 High')

  // The slider stops at the highest level.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that drags the pointer
  await lowStep.dispatchEvent('pointermove', pointer(1000, 1))
  await expect(effortValue).toHaveText('(Max)')

  // Dragging back to the left lowers it again, and the release keeps it.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that drags the pointer
  await lowStep.dispatchEvent('pointermove', pointer(116, 1))
  await expect(effortValue).toHaveText('(Medium)')
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that drags the pointer
  await lowStep.dispatchEvent('pointerup', pointer(116, 0))
  await expect(effortValue).toHaveText('(Medium)')
  await expect(modelButtonLabel).toHaveText('Opus 5.5 Medium')
  await expect(menu).toBeVisible()

  // The click on the pressed step that ends the drag does not choose that step.
  await clickButton(Command, 'slashChoice:effort:low')
  await expect(modelButtonLabel).toHaveText('Opus 5.5 Medium')
  await expect(effortValue).toHaveText('(Medium)')

  // A later click on a step chooses it again.
  await clickButton(Command, 'slashChoice:effort:xhigh')
  await expect(effortValue).toHaveText('(Extra high)')

  // Choosing the default effort again, so the next tests start with it.
  await clickButton(Command, 'slashChoice:effort:default')
  await expect(modelButtonLabel).toHaveText('Opus 5.5')
}
