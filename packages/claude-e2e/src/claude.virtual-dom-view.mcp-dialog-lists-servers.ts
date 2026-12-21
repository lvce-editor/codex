import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mcp-dialog-lists-servers'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The mcp_status response of Claude CLI 2.1.353 for a connected server with
  // tools and a server that needs a login.
  await useMockDataAndShowClaude(Command, {
    mcpServers: [
      {
        config: { type: 'http', url: 'https://example.com/mcp' },
        name: 'github',
        scope: 'user',
        serverInfo: { name: 'GitHub', version: '1.2.0' },
        status: 'connected',
        tools: [
          { description: 'Create an issue', name: 'create_issue' },
          { description: 'List the issues of a repository', name: 'list_issues' },
        ],
      },
      { name: 'linear', scope: 'project', status: 'needs-auth' },
    ],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const dialog = Locator('.ClaudeMcpDialog')
  const title = Locator('.ClaudeMcpDialogTitle')
  const servers = Locator('.ClaudeMcpServer')
  const firstServer = servers.nth(0)
  const secondServer = servers.nth(1)
  const firstName = firstServer.locator('.ClaudeMcpServerName')
  const firstStatus = firstServer.locator('.ClaudeMcpServerStatus')
  const firstScope = firstServer.locator('.ClaudeMcpServerScope')
  const secondName = secondServer.locator('.ClaudeMcpServerName')
  const secondStatus = secondServer.locator('.ClaudeMcpServerStatus')
  const secondNeedsAuth = secondServer.locator('.ClaudeMcpServerStatusNeedsAuth')
  const secondTools = secondServer.locator('.ClaudeMcpTool')
  const tools = Locator('.ClaudeMcpTool')
  const firstTool = tools.nth(0)
  const firstToolName = firstTool.locator('.ClaudeMcpToolName')
  const firstToolDescription = firstTool.locator('.ClaudeMcpToolDescription')
  const empty = Locator('.ClaudeMcpEmpty')
  const error = Locator('.ClaudeMcpError')
  const userMessage = Locator('.ClaudeUserMessage')

  // Typing /mcp offers the MCP servers action.
  await focusPrompt(Command)
  await setPrompt(Command, '/mcp')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('MCP servers')

  // Enter opens the MCP servers dialog instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('MCP servers')

  // Both servers are listed with their status.
  await expect(servers).toHaveCount(2)
  await expect(firstName).toHaveText('github')
  await expect(firstStatus).toHaveText('Connected')
  await expect(firstScope).toHaveText('user')
  await expect(secondName).toHaveText('linear')
  await expect(secondStatus).toHaveText('Needs authentication')
  await expect(secondNeedsAuth).toHaveCount(1)

  // The connected server lists its tools.
  await expect(tools).toHaveCount(2)
  await expect(firstToolName).toHaveText('create_issue')
  await expect(firstToolDescription).toHaveText('Create an issue')
  await expect(secondTools).toHaveCount(0)
  await expect(empty).toHaveCount(0)
  await expect(error).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)

  // Escape closes the dialog.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)

  // Sending /mcp opens the dialog too, and the close button closes it.
  await focusPrompt(Command)
  await setPrompt(Command, '/mcp')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(servers).toHaveCount(2)
  await clickButton(Command, 'closeMcpDialog')
  await expect(dialog).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)
}
