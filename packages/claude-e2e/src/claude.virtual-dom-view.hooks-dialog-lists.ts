import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.hooks-dialog-lists'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The get_hooks_listing response of Claude CLI 2.1.353 for a PreToolUse hook
  // of the project settings.
  await useMockDataAndShowClaude(Command, {
    hooks: {
      events: [{ hookCount: 1, name: 'PreToolUse', summary: 'Before tool execution', supportsMatcher: true }],
      hooks: [
        {
          commandText: 'npm run lint',
          contentLabel: 'Command',
          displayText: 'npm run lint',
          event: 'PreToolUse',
          matcher: 'Bash',
          source: 'projectSettings',
          sourceLabel: 'Project settings (.claude/settings.json)',
          type: 'command',
        },
      ],
    },
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const dialog = Locator('.ClaudeHooksDialog')
  const title = Locator('.ClaudeHooksDialogTitle')
  const events = Locator('.ClaudeHooksEvent')
  const eventName = Locator('.ClaudeHooksEventName')
  const eventSummary = Locator('.ClaudeHooksEventSummary')
  const hooks = Locator('.ClaudeHooksEvent .ClaudeHooksItem')
  const matcher = Locator('.ClaudeHooksItemMatcher')
  const text = Locator('.ClaudeHooksItemText')
  const source = Locator('.ClaudeHooksItemSource')
  const empty = Locator('.ClaudeHooksEmpty')
  const userMessage = Locator('.ClaudeUserMessage')

  // Typing /hooks offers the Hooks action.
  await focusPrompt(Command)
  await setPrompt(Command, '/hooks')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Hooks')

  // Enter opens the Hooks dialog instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('Hooks')

  // The hook is listed under its event.
  await expect(events).toHaveCount(1)
  await expect(eventName).toHaveText('PreToolUse')
  await expect(eventSummary).toHaveText('Before tool execution')
  await expect(hooks).toHaveCount(1)
  await expect(matcher).toHaveText('Bash')
  await expect(text).toHaveText('npm run lint')
  await expect(source).toHaveText('Project settings (.claude/settings.json)')
  await expect(empty).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)

  // Escape closes the dialog.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)

  // Sending /hooks opens the dialog too, and the close button closes it.
  await focusPrompt(Command)
  await setPrompt(Command, '/hooks')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(text).toHaveText('npm run lint')
  await clickButton(Command, 'closeHooksDialog')
  await expect(dialog).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)
}
