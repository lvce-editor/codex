import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const serverPath = join(
  dirname(require.resolve('@lvce-editor/server/package.json')),
  'bin',
  'server.js',
)

const killTree = (child) => {
  if (process.platform === 'win32') {
    execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    })
    return
  }
  process.kill(-child.pid, 'SIGKILL')
}

const waitForUrl = (child) => {
  return new Promise((resolve, reject) => {
    let output = ''
    const handleData = (data) => {
      output += data
      const match = output.match(/listening on (http:\/\/\S+)/)
      if (match) {
        cleanup()
        resolve(match[1])
      }
    }
    const handleExit = (code) => {
      cleanup()
      reject(new Error(`server exited with code ${code}:\n${output}`))
    }
    const cleanup = () => {
      child.stdout.off('data', handleData)
      child.stderr.off('data', handleData)
      child.off('exit', handleExit)
    }
    child.stdout.on('data', handleData)
    child.stderr.on('data', handleData)
    child.on('exit', handleExit)
  })
}

// The dev script links the Claude extension, which makes the server render the
// index page dynamically. Older servers marked that page as Electron, so the
// browser workbench stayed blank.
test('dev server serves the remote platform when an extension is linked', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'codex-server-test-'))
  const child = spawn(
    process.execPath,
    [
      serverPath,
      '--only-extension=packages/extension',
      `--link=${join(root, 'packages', 'claude-extension')}`,
    ],
    {
      cwd: root,
      detached: process.platform !== 'win32',
      env: {
        ...process.env,
        PORT: '0',
        XDG_CACHE_HOME: join(profile, 'cache'),
        XDG_CONFIG_HOME: join(profile, 'config'),
        XDG_DATA_HOME: join(profile, 'data'),
        XDG_STATE_HOME: join(profile, 'state'),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  try {
    const url = await waitForUrl(child)
    const response = await fetch(url)
    assert.equal(response.status, 200)
    const html = await response.text()
    const config = html.match(
      /<script\b[^>]*\bid="Config"[^>]*>([\s\S]*?)<\/script>/,
    )
    assert.ok(config, 'index.html contains a Config script')
    assert.equal(JSON.parse(config[1]).platform, 'remote')
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit')
      killTree(child)
      await exited
    }
    await rm(profile, { force: true, maxRetries: 5, recursive: true })
  }
})
