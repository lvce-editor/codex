import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mcp-dialog-failed-server'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The mcp_status response of Claude CLI 2.1.353 for a project server whose
  // command does not exist.
  await useMockDataAndShowClaude(Command, {
    mcpServers: [
      {
        config: { args: [], command: '/nonexistent/mcp-binary', type: 'stdio' },
        error: "ENOENT: no such file or directory, posix_spawn '/nonexistent/mcp-binary'",
        name: 'broken',
        scope: 'project',
        status: 'failed',
        transport: 'stdio',
      },
    ],
  })

  const dialog = Locator('.ClaudeMcpDialog')
  const servers = Locator('.ClaudeMcpServer')
  const serverName = Locator('.ClaudeMcpServerName')
  const status = Locator('.ClaudeMcpServerStatusFailed')
  const serverError = Locator('.ClaudeMcpServerError')
  const tools = Locator('.ClaudeMcpTool')
  const dialogError = Locator('.ClaudeMcpError')

  await clickButton(Command, 'slash:mcpServers')
  await expect(dialog).toBeVisible()

  // The failed server shows its status and why it failed.
  await expect(servers).toHaveCount(1)
  await expect(serverName).toHaveText('broken')
  await expect(status).toHaveText('Failed')
  await expect(serverError).toHaveText("ENOENT: no such file or directory, posix_spawn '/nonexistent/mcp-binary'")
  await expect(tools).toHaveCount(0)
  // The list itself was read, so the dialog shows no error of its own.
  await expect(dialogError).toHaveCount(0)

  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
}
