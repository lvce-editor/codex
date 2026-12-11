import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.unavailable'

// The notice depends on the workspace: the headless test workspace is a
// virtual http:// folder, while a local folder explains the node process.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    unavailable: 'Node rpc is not available on this platform',
  })

  const panel = Locator('.ClaudeUnavailable')
  const empty = Locator('.ClaudeEmpty')
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const notice = Locator('.ClaudeNotice')
  const icon = panel.locator('.ClaudeUnavailableIcon')
  const title = panel.locator('.ClaudeUnavailableTitle')
  const steps = panel.locator('.ClaudeUnavailableStepsItem')
  const code = panel.locator('.ClaudeUnavailableCode')

  // The panel replaces the welcome text, without a second notice above it.
  await expect(panel).toBeVisible()
  await expect(icon).toBeVisible()
  await expect(empty).toHaveCount(0)
  await expect(notice).toHaveCount(0)
  await expect(title).toContainText('Claude Code')
  await expect(steps).toHaveCount(2)
  await expect(code).toContainText('Error code: CLAUDE_')

  // Retry keeps the panel while Claude Code still cannot start.
  await Command.executeExtensionCommand('claude.refreshAccount')
  await expect(panel).toBeVisible()

  // Once Claude Code can start, the welcome text returns.
  await useMockDataAndShowClaude(Command, {})
  await expect(panel).toHaveCount(0)
  await expect(emptyTitle).toHaveText('Claude Code')
}
