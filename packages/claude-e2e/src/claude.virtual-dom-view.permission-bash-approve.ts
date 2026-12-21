import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  npmInitSuggestion,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-bash-approve'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // In manual mode the CLI asks for the permission to run the command.
      ...bashPermissionEvents('tool-1', 'npm init -y --scope=@comparison', 'Initialize package.json with scope', {
        suggestions: [npmInitSuggestion],
      }),
      toolResultEvent('tool-1', 'Wrote to /test/package.json'),
      ...textEvents('npm init created a scoped package.json.', 'mock-message-2'),
      successResult('npm init created a scoped package.json.'),
    ],
  })
  await submitPrompt(Command, 'Run npm init -y --scope=@comparison')

  const card = Locator('.ClaudePermission')
  const title = Locator('.ClaudePermissionTitle')
  const command = Locator('.ClaudePermissionCommand')
  const description = Locator('.ClaudePermissionDescription')
  const options = Locator('.ClaudePermissionOption')
  const yes = options.nth(0)
  const allowAlways = options.nth(1)
  const no = options.nth(2)
  const feedback = Locator('.ClaudePermissionFeedback')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  // The card shows the command, its description and the choices, instead of
  // failing the command.
  await expect(card).toBeVisible()
  await expect(title).toHaveText('Allow this bash command?')
  await expect(command).toHaveText('$npm init -y --scope=@comparison')
  await expect(description).toHaveText('Initialize package.json with scope')
  await expect(options).toHaveCount(3)
  await expect(yes).toHaveText('Yes')
  await expect(allowAlways).toHaveText('Yes, allow npm init * for')
  const rule = Locator('.ClaudePermissionRule')
  const scope = Locator('.ClaudePermissionScope')
  await expect(rule).toHaveText('npm init *')
  await expect(scope).toHaveText('this project (just you)⌄')
  await expect(no).toHaveText('NoEsc')
  await expect(feedback).toHaveAttribute('placeholder', 'Tell Claude what to do instead')

  // Yes runs the command, and its output appears.
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveText('Wrote to /test/package.json')
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(transcript).toContainText('npm init created a scoped package.json.')
  await expect(status).toHaveText('')
}
