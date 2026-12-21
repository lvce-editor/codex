import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mcp-dialog-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {})

  const dialog = Locator('.ClaudeMcpDialog')
  const empty = Locator('.ClaudeMcpEmpty')
  const emptyTitle = Locator('.ClaudeMcpEmptyTitle')
  const emptyText = Locator('.ClaudeMcpEmptyText')
  const servers = Locator('.ClaudeMcpServer')
  const error = Locator('.ClaudeMcpError')
  const link = Locator('.ClaudeMcpLink')

  // Without MCP servers, the dialog explains what they are.
  await clickButton(Command, 'slash:mcpServers')
  await expect(dialog).toBeVisible()
  await expect(empty).toBeVisible()
  await expect(emptyTitle).toHaveText('No MCP servers configured')
  await expect(emptyText).toHaveText('MCP servers give Claude Code tools and data from other apps, such as GitHub, databases or design tools.')
  await expect(servers).toHaveCount(0)
  await expect(error).toHaveCount(0)
  await expect(link).toHaveText('Learn more about MCP')

  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
}
