import { expect, test } from '@jest/globals'
import { getWorkspaceHost } from '../src/parts/GetWorkspaceHost/GetWorkspaceHost.ts'
import { getWorkspaceKind } from '../src/parts/GetWorkspaceKind/GetWorkspaceKind.ts'
import { getWorkspaceScheme } from '../src/parts/GetWorkspaceScheme/GetWorkspaceScheme.ts'
import { UnsupportedWorkspaceError } from '../src/parts/Workspace/Workspace.ts'

test('treats paths and file uris as local workspaces', () => {
  expect(getWorkspaceKind('')).toBe('local')
  expect(getWorkspaceKind('/home/user/project')).toBe('local')
  expect(getWorkspaceKind(String.raw`C:\Users\user\project`)).toBe('local')
  expect(getWorkspaceKind('file:///home/user/project')).toBe('local')
})

test('treats Remote SSH and other transport schemes as remote workspaces', () => {
  expect(getWorkspaceKind('remote-ssh://user@example.com/home/user')).toBe(
    'remote',
  )
  expect(getWorkspaceKind('Remote-SSH://example.com/srv')).toBe('remote')
})

test('rejects virtual file systems of Lvce Editor', () => {
  expect(getWorkspaceKind('memfs:///workspace')).toBe('unsupported')
  expect(getWorkspaceKind('html:///index.html')).toBe('unsupported')
  expect(getWorkspaceKind('fetch://example.com/folder')).toBe('unsupported')
  expect(getWorkspaceKind('https://example.com/folder')).toBe('unsupported')
})

test('reads the scheme and host of a workspace', () => {
  expect(getWorkspaceScheme('MEMFS:///workspace')).toBe('memfs')
  expect(getWorkspaceScheme('/home/user')).toBe('')
  expect(getWorkspaceHost('remote-ssh://user@example.com/home/user')).toBe(
    'example.com',
  )
  expect(getWorkspaceHost('/home/user')).toBe('')
})

test('names the scheme and a stable code for an unsupported workspace', () => {
  const error = new UnsupportedWorkspaceError('memfs')
  expect(error.message).toBe('Claude Code does not support memfs:// workspaces')
  expect(error.code).toBe('CLAUDE_UNSUPPORTED_WORKSPACE')
  expect(error.scheme).toBe('memfs')
})
