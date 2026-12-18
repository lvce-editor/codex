import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.settings-initial-permission-mode'

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  const button = Locator('.ClaudePermissionButton')
  const statuses = Locator('.ClaudeRunStatus')
  await Settings.update({
    'claude.initialPermissionMode': 'plan',
  })
  try {
    // A new chat starts in the mode of the setting.
    await useMockDataAndShowClaude(Command)
    await expect(button).toHaveText('Plan')

    // A mode chosen in the chat stays for its prompts.
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:acceptEdits')
    await expect(button).toHaveText('Accept edits')
    await submitPrompt(Command, 'Change the title')
    await expect(statuses).toHaveText('Done')
    await expect(button).toHaveText('Accept edits')

    // The next chat starts in the mode of the setting again.
    await clickButton(Command, 'newChat')
    await expect(statuses).toHaveCount(0)
    await expect(button).toHaveText('Plan')

    // Without the setting, a new chat keeps the mode chosen last.
    await Settings.update({
      'claude.initialPermissionMode': '',
    })
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:acceptEdits')
    await clickButton(Command, 'newChat')
    await expect(button).toHaveText('Accept edits')
  } finally {
    await Settings.update({
      'claude.initialPermissionMode': '',
    })
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
