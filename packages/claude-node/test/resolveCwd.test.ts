import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { getCwdPath, resolveCwd } from '../src/parts/ResolveCwd/ResolveCwd.ts'
import { resolveWorkspaceFolder } from '../src/parts/ResolveWorkspaceFolder/ResolveWorkspaceFolder.ts'

// Remote SSH hosts use posix paths, so a local folder can only stand in for a
// remote folder on posix systems.
const isWindows = process.platform === 'win32'

const withFolder = (fn: (folder: string) => void): void => {
  const folder = mkdtempSync(join(tmpdir(), 'claude-cwd-'))
  try {
    fn(folder)
  } finally {
    rmSync(folder, { force: true, recursive: true })
  }
}

void test('uses plain paths and file uris as they are', () => {
  withFolder((folder) => {
    assert.equal(getCwdPath(folder), folder)
    assert.equal(getCwdPath(pathToFileURL(folder).toString()), folder)
  })
})

void test('uses the path of a remote workspace on the remote host', () => {
  assert.equal(
    getCwdPath('remote-ssh://user@example.com/home/user/my%20project'),
    '/home/user/my project',
  )
  assert.equal(getCwdPath('remote-ssh://example.com:2222/srv/app'), '/srv/app')
})

void test('resolves existing folders only', () => {
  withFolder((folder) => {
    assert.equal(resolveCwd(folder), folder)
    assert.equal(resolveCwd(pathToFileURL(folder).toString()), folder)
    assert.equal(resolveCwd(join(folder, 'missing')), undefined)
    assert.equal(resolveCwd(''), undefined)
    assert.equal(resolveCwd(undefined), undefined)
  })
})

void test(
  'resolves the folder of a remote workspace on the remote host',
  { skip: isWindows },
  () => {
    withFolder((folder) => {
      const uri = `remote-ssh://user@example.com${folder}`
      assert.equal(resolveCwd(uri), folder)
      assert.equal(resolveWorkspaceFolder(uri), folder)
    })
  },
)

void test('does not list files of a virtual workspace', () => {
  assert.equal(resolveWorkspaceFolder('memfs:///workspace'), '')
  assert.equal(resolveCwd('memfs:///workspace'), undefined)
})
