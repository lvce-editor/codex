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

  expect(manifest).toStrictEqual(
    expect.objectContaining({
      browser: 'dist/claudeMain.js',
      contentSecurityPolicy: ["default-src 'none'", "script-src 'self'"],
      id: 'builtin.claude',
      isolated: true,
      // The copy button under an answer writes to the clipboard, and Sign in
      // runs `claude auth login` in an integrated terminal.
      permissions: ['clipboard.write', 'terminal.execute'],
    }),
  )
  expect(manifest.configuration['claude.path'].default).toBe('claude')
  expect(manifest.rpc).toContainEqual(nodeRpc)
  expect(new URL(nodeRpc.url, manifestUrl).pathname).toContain('/packages/claude-extension/node/dist/claudeProcess.js')
  expect(manifest.keybindings).toContainEqual({
    command: 'claude.permissionMode.cycle',
    key: 'Shift+Tab',
    when: 'claude.permissionModeCycle',
  })
  for (const keybinding of [
    { command: 'claude.modelMenu.accept', key: 'Enter', when: 'claude.modelMenuFocus' },
    { command: 'claude.modelMenu.close', key: 'Escape', when: 'claude.modelMenuFocus' },
    { command: 'claude.submit', key: 'Enter', when: 'claude.enterSends' },
    {
      command: 'claude.submit',
      key: 'Ctrl+Enter',
      when: 'claude.composerFocus',
    },
    // Like Shift+Enter, Alt+Enter starts a new line.
    { command: 'claude.insertLineBreak', key: 'Alt+Enter', when: 'claude.composerFocus' },
    { command: 'claude.stop', key: 'Escape', when: 'claude.escapeStops' },
    { command: 'claude.question.selectNext', key: 'DownArrow', when: 'claude.questionFocus' },
    { command: 'claude.question.selectPrevious', key: 'UpArrow', when: 'claude.questionFocus' },
    { command: 'claude.question.toggle', key: 'Space', when: 'claude.questionFocus' },
    { command: 'claude.question.submit', key: 'Enter', when: 'claude.questionSubmit' },
    { command: 'claude.question.cancel', key: 'Escape', when: 'claude.questionCancel' },
    { command: 'claude.question.choose1', key: '1', when: 'claude.questionFocus' },
    { command: 'claude.question.choose9', key: '9', when: 'claude.questionFocus' },
    { command: 'claude.plan.selectNext', key: 'DownArrow', when: 'claude.planFocus' },
    { command: 'claude.plan.selectPrevious', key: 'UpArrow', when: 'claude.planFocus' },
    { command: 'claude.plan.submit', key: 'Enter', when: 'claude.planSubmit' },
    { command: 'claude.plan.keepPlanning', key: 'Escape', when: 'claude.planCancel' },
    { command: 'claude.promptHistory.up', key: 'UpArrow', when: 'claude.promptHistoryUp' },
    { command: 'claude.promptHistory.down', key: 'DownArrow', when: 'claude.promptHistoryDown' },
  ]) {
    expect(manifest.keybindings).toContainEqual(keybinding)
  }
  expect(manifest.views).toContainEqual(
    expect.objectContaining({
      css: 'media/claude.css',
      icon: 'media/claude.svg',
      id: 'claude.views.chat',
      kind: 'virtualDom',
      // Like VS Code, Claude Code opens in the secondary side bar by default.
      preferredLocation: 'secondarySideBar',
    }),
  )
})

test('declares the command of every keybinding', async () => {
  // Lvce runs the command of an extension keybinding only when the extension
  // declares it, otherwise keys such as Shift+Tab do nothing.
  const manifest = JSON.parse(await readFile(new URL('../extension.json', import.meta.url), 'utf8'))
  const declared = new Set(manifest.commands.map((command: { readonly id: string }) => command.id))
  const undeclared = manifest.keybindings
    .map((keybinding: { readonly command: string }) => keybinding.command)
    .filter((command: string) => !declared.has(command))
  expect(undeclared).toStrictEqual([])
  expect(declared.has('claude.permissionMode.cycle')).toBe(true)
})

test('gives the arrow keys of open menus, cards and the session history priority over the prompt history', async () => {
  // Lvce runs the first keybinding whose context is set. A context of a closed
  // Claude view can stay set, so the prompt history keys must not take the
  // arrow keys from the session history or a menu that is open.
  const manifest = JSON.parse(await readFile(new URL('../extension.json', import.meta.url), 'utf8'))
  const commands: readonly string[] = manifest.keybindings
    .filter((keybinding: { readonly key: string }) => keybinding.key === 'UpArrow' || keybinding.key === 'DownArrow')
    .map((keybinding: { readonly command: string }) => keybinding.command)
  const firstPromptHistoryIndex = commands.findIndex((command) => command.startsWith('claude.promptHistory.'))
  const otherCommands = commands.filter((command) => !command.startsWith('claude.promptHistory.'))
  expect(otherCommands).toContain('claude.historyMenu.selectPrevious')
  expect(commands.slice(firstPromptHistoryIndex)).toStrictEqual(['claude.promptHistory.down', 'claude.promptHistory.up'])
})

test('declares the Logout and Show Logs commands with their activation events', async () => {
  const manifest = JSON.parse(await readFile(new URL('../extension.json', import.meta.url), 'utf8'))
  const labels = new Map(manifest.commands.map((command: { readonly id: string; readonly label: string }) => [command.id, command.label]))
  expect(labels.get('claude.logout')).toBe('Claude Code: Logout')
  expect(labels.get('claude.showLogs')).toBe('Claude Code: Show Logs')
  expect(manifest.activation).toStrictEqual(expect.arrayContaining(['onCommand:claude.logout', 'onCommand:claude.showLogs']))
})

test('declares the settings of the Claude view with their defaults', async () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8'))
  const { defaultSettings, settingsPrefix } = await import('../src/parts/ClaudeSettings/ClaudeSettings.ts')
  for (const [name, value] of Object.entries(defaultSettings)) {
    const definition = manifest.configuration[`${settingsPrefix}${name}`]
    expect(definition).toStrictEqual(expect.objectContaining({ description: expect.any(String) }))
    expect(definition.default).toStrictEqual(name === 'environmentVariables' ? [] : value)
  }
  expect(manifest.configuration['claude.initialPermissionMode'].enum).toStrictEqual(['', 'manual', 'acceptEdits', 'plan', 'auto'])
})
