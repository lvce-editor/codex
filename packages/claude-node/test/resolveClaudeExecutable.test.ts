import assert from 'node:assert/strict'
import { delimiter, join } from 'node:path'
import { test } from 'node:test'
import { getExecutableEnvironment } from '../src/parts/GetExecutableEnvironment/GetExecutableEnvironment.ts'
import {
  resolveClaudeExecutable,
  type ResolveEnvironment,
} from '../src/parts/ResolveClaudeExecutable/ResolveClaudeExecutable.ts'

const home = '/home/user'
const nvmRoot = join(home, '.nvm', 'versions', 'node')

const createEnvironment = (
  files: readonly string[],
  overrides: Partial<ResolveEnvironment> = {},
): ResolveEnvironment => {
  const existing = new Set(files)
  const directories = new Map<string, string[]>([
    [nvmRoot, ['v9.0.0', 'v10.1.0', 'v10.0.0', 'lts', 'v27.0.0-alpha']],
  ])
  return {
    env: { PATH: `/usr/bin${delimiter}/bin` },
    homeDirectory: home,
    isExecutableFile: (path) => existing.has(path),
    listDirectory: (path) => directories.get(path) ?? [],
    platform: 'linux',
    ...overrides,
  }
}

void test('keeps an absolute executable path unchanged', () => {
  const environment = createEnvironment(['/opt/claude/bin/claude'])

  assert.deepEqual(
    resolveClaudeExecutable('/opt/claude/bin/claude', environment),
    { command: '/opt/claude/bin/claude', directory: undefined },
  )
})

void test('keeps an explicit relative path with a separator unchanged', () => {
  const environment = createEnvironment([join(home, '.local', 'bin', 'claude')])

  assert.deepEqual(resolveClaudeExecutable('./bin/claude', environment), {
    command: './bin/claude',
    directory: undefined,
  })
})

void test('uses a bare name found on the inherited PATH', () => {
  const environment = createEnvironment([
    join('/bin', 'claude'),
    join(home, '.local', 'bin', 'claude'),
  ])

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: 'claude',
    directory: undefined,
  })
})

void test('falls back to the native installer location when PATH lacks claude', () => {
  const environment = createEnvironment([join(home, '.local', 'bin', 'claude')])

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: join(home, '.local', 'bin', 'claude'),
    directory: join(home, '.local', 'bin'),
  })
})

void test('finds claude in the newest nvm version when not on PATH', () => {
  const environment = createEnvironment([
    join(nvmRoot, 'v9.0.0', 'bin', 'claude'),
    join(nvmRoot, 'v10.0.0', 'bin', 'claude'),
    join(nvmRoot, 'v10.1.0', 'bin', 'claude'),
  ])

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: join(nvmRoot, 'v10.1.0', 'bin', 'claude'),
    directory: join(nvmRoot, 'v10.1.0', 'bin'),
  })
})

void test('prefers NVM_BIN over the newest nvm version', () => {
  const nvmBin = join(home, 'custom-nvm', 'bin')
  const environment = createEnvironment(
    [join(nvmBin, 'claude'), join(nvmRoot, 'v10.1.0', 'bin', 'claude')],
    { env: { NVM_BIN: nvmBin, PATH: '/usr/bin' } },
  )

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: join(nvmBin, 'claude'),
    directory: nvmBin,
  })
})

void test('returns the bare name when claude is installed nowhere', () => {
  const environment = createEnvironment([])

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: 'claude',
    directory: undefined,
  })
})

void test('checks .cmd and .exe names on Windows', () => {
  const windowsHome = 'C:\\Users\\user'
  const appData = 'C:\\Users\\user\\AppData\\Roaming'
  const npmBin = join(appData, 'npm')
  const environment = createEnvironment([join(npmBin, 'claude.cmd')], {
    env: { APPDATA: appData, Path: 'C:\\Windows' },
    homeDirectory: windowsHome,
    platform: 'win32',
  })

  assert.deepEqual(resolveClaudeExecutable('claude', environment), {
    command: join(npmBin, 'claude.cmd'),
    directory: npmBin,
  })
})

void test('prepends the resolved directory to PATH', () => {
  const env = getExecutableEnvironment(
    {
      command: '/home/user/.local/bin/claude',
      directory: '/home/user/.local/bin',
    },
    { HOME: home, PATH: '/usr/bin' },
  )

  assert.equal(env.PATH, `/home/user/.local/bin${delimiter}/usr/bin`)
  assert.equal(env.HOME, home)
})

void test('prepends to a Windows-style Path key', () => {
  const env = getExecutableEnvironment(
    { command: 'C:\\npm\\claude.cmd', directory: 'C:\\npm' },
    { Path: 'C:\\Windows' },
  )

  assert.deepEqual(env, { Path: `C:\\npm${delimiter}C:\\Windows` })
})

void test('leaves the environment unchanged when no directory is needed', () => {
  const current = { PATH: '/usr/bin' }

  assert.equal(
    getExecutableEnvironment(
      { command: 'claude', directory: undefined },
      current,
    ),
    current,
  )
})
