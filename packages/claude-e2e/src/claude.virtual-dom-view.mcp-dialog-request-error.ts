import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mcp-dialog-request-error'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // The CLI answers the mcp_status request with an error control response.
  await useMockDataAndShowClaude(Command, { mcpStatusError: 'MCP is unavailable' })

  const input = Locator('.ClaudeInput')
  const dialog = Locator('.ClaudeMcpDialog')
  const error = Locator('.ClaudeMcpError')
  const errorText = Locator('.ClaudeMcpErrorText')
  const retry = Locator('.ClaudeMcpRetry')
  const loading = Locator('.ClaudeMcpLoading')
  const servers = Locator('.ClaudeMcpServer')
  const empty = Locator('.ClaudeMcpEmpty')

  await clickButton(Command, 'slash:mcpServers')
  await expect(dialog).toBeVisible()

  // The dialog shows the error instead of loading forever, like the Claude
  // Code VS Code extension, with a button to try again.
  await expect(error).toBeVisible()
  await expect(errorText).toHaveText('Couldn’t load servers: MCP is unavailable')
  await expect(retry).toHaveText('Try again')
  await expect(loading).toHaveCount(0)
  await expect(servers).toHaveCount(0)
  await expect(empty).toHaveCount(0)

  // Trying again reads the servers again and ends with the error again.
  await clickButton(Command, 'retryMcpStatus')
  await expect(errorText).toHaveText('Couldn’t load servers: MCP is unavailable')
  await expect(loading).toHaveCount(0)

  // The dialog still closes, and the prompt works afterwards.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await focusPrompt(Command)
  await setPrompt(Command, 'hello')
  await expect(input).toHaveValue('hello')
}
