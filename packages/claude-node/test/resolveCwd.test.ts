import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { resolveWorkspaceFolder } from '../src/parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'
import { getCwdPath, resolveCwd } from '../src/parts/ResolveCwd/ResolveCwd.ts'

void test('uses plain paths and file uris as they are', () => {
  assert.equal(getCwdPath('/home/user/project'), '/home/user/project')
  assert.equal(
    getCwdPath(pathToFileURL('/home/user/my project').toString()),
    '/home/user/my project',
  )
})

void test('uses the path of a remote workspace on the remote host', () => {
  assert.equal(
    getCwdPath('remote-ssh://user@example.com/home/user/my%20project'),
    '/home/user/my project',
  )
  assert.equal(getCwdPath('remote-ssh://example.com:2222/srv/app'), '/srv/app')
})

void test('resolves existing folders only', () => {
  const folder = mkdtempSync(join(tmpdir(), 'claude-cwd-'))
  try {
    assert.equal(resolveCwd(folder), folder)
    assert.equal(resolveCwd(`remote-ssh://user@example.com${folder}`), folder)
    assert.equal(resolveCwd(join(folder, 'missing')), undefined)
    assert.equal(resolveCwd(''), undefined)
    assert.equal(resolveCwd(undefined), undefined)
  } finally {
    rmSync(folder, { force: true, recursive: true })
  }
})

void test('lists files in the remote folder of a remote workspace', () => {
  const folder = mkdtempSync(join(tmpdir(), 'claude-cwd-'))
  try {
    assert.equal(
      resolveWorkspaceFolder(`remote-ssh://user@example.com${folder}`),
      folder,
    )
    assert.equal(resolveWorkspaceFolder('memfs:///workspace'), '')
  } finally {
    rmSync(folder, { force: true, recursive: true })
  }
})
