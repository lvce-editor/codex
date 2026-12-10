import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'

test('declares an isolated Claude view and node cli rpc', async () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8'))
  const nodeRpc = {
    id: 'builtin.claude.cli',
    name: 'Claude Code CLI',
    onRemote: 'runOnRemote',
    type: 'node-process',
    url: 'node/dist/claudeProcess.js',
  }

  expect(manifest).toEqual(
    expect.objectContaining({
      browser: 'dist/claudeMain.js',
      contentSecurityPolicy: ["default-src 'none'", "script-src 'self'"],
      id: 'builtin.claude',
      isolated: true,
    }),
  )
  expect(manifest.configuration['claude.path'].default).toBe('claude')
  expect(manifest.rpc).toContainEqual(nodeRpc)
  expect(new URL(nodeRpc.url, manifestUrl).pathname).toContain(
    '/packages/claude-extension/node/dist/claudeProcess.js',
  )
  expect(manifest.keybindings).toContainEqual({
    command: 'claude.permissionMode.cycle',
    key: 'Shift+Tab',
    when: 'claude.chatFocus',
  })
  expect(manifest.views).toContainEqual(
    expect.objectContaining({
      css: 'media/claude.css',
      icon: 'media/claude.svg',
      id: 'claude.views.chat',
      kind: 'virtualDom',
    }),
  )
})
