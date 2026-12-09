import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.access-picker'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [], {
    config: {
      approval_policy: 'on-request',
      model: 'mock-codex',
      model_reasoning_effort: null,
      sandbox_mode: 'workspace-write',
    },
  })

  const button = Locator('.CodexAccessLabel')
  const menu = Locator('.CodexAccessMenu')
  const items = Locator('.CodexAccessItem')
  const title = Locator('.CodexAccessMenuTitle')
  const checked = Locator('.CodexAccessItemChecked .CodexAccessItemLabel')
  const askItem = items.nth(0)
  const autoItem = items.nth(1)
  const fullItem = items.nth(2)
  await expect(button).toHaveText('Ask for approval')
  await expect(menu).toHaveCount(0)

  await clickButton(Command, 'toggleAccessMenu')
  await expect(menu).toBeVisible()
  await expect(title).toHaveText('How should Codex actions be approved?')
  await expect(items).toHaveCount(3)
  await expect(askItem).toContainText('Ask for approval')
  await expect(askItem).toContainText(
    'Always ask to edit external files and use the internet',
  )
  await expect(autoItem).toContainText('Approve for me')
  await expect(autoItem).toContainText(
    'Only ask for actions detected as potentially unsafe',
  )
  await expect(fullItem).toContainText('Full access')
  await expect(fullItem).toContainText(
    'Unrestricted access to the internet and any file on your computer',
  )
  await expect(checked).toHaveText('Ask for approval')

  await clickButton(Command, 'access:full')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Full access')

  await clickButton(Command, 'toggleAccessMenu')
  await expect(checked).toHaveText('Full access')
  await clickButton(Command, 'toggleAccessMenu')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Full access')
}
