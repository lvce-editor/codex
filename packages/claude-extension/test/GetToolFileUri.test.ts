import { expect, test } from '@jest/globals'
import { getToolFileUri } from '../src/parts/GetToolFileUri/GetToolFileUri.ts'

const folder = '/home/a/project'
const folderUri = 'file:///home/a/project'

test('maps an absolute path in the workspace to a uri in the workspace', () => {
  expect(getToolFileUri('/home/a/project/src/math.js', folder, folderUri)).toBe('file:///home/a/project/src/math.js')
})

test('resolves a relative path against the workspace folder', () => {
  expect(getToolFileUri('src/math.js', folder, folderUri)).toBe('file:///home/a/project/src/math.js')
  expect(getToolFileUri('./math.js', folder, folderUri)).toBe('file:///home/a/project/math.js')
})

test('strips a trailing slash from the workspace uri', () => {
  expect(getToolFileUri('/home/a/project/a.js', folder, `${folderUri}/`)).toBe('file:///home/a/project/a.js')
})

test('encodes each segment of the path', () => {
  expect(getToolFileUri('/home/a/project/my dir/a #1.js', folder, folderUri)).toBe('file:///home/a/project/my%20dir/a%20%231.js')
})

test('accepts a Windows path in the workspace', () => {
  expect(getToolFileUri('C:\\work\\app\\a.js', 'C:\\work\\app', 'file:///C:/work/app')).toBe('file:///C:/work/app/a.js')
})

test('returns an empty string for files outside of the workspace folder', () => {
  expect(getToolFileUri('/home/a/other/a.js', folder, folderUri)).toBe('')
  expect(getToolFileUri('/home/a/project-old/a.js', folder, folderUri)).toBe('')
  expect(getToolFileUri('/etc/hosts', folder, folderUri)).toBe('')
})

test('returns an empty string for paths that climb out of the workspace', () => {
  expect(getToolFileUri('../secret.js', folder, folderUri)).toBe('')
  expect(getToolFileUri('src/../../secret.js', folder, folderUri)).toBe('')
})

test('returns an empty string without a path, a folder or a workspace uri', () => {
  expect(getToolFileUri('', folder, folderUri)).toBe('')
  expect(getToolFileUri('a.js', folder, '')).toBe('')
  expect(getToolFileUri('/home/a/project/a.js', '', '')).toBe('')
})

test('returns an empty string for a path of a folder', () => {
  expect(getToolFileUri('src/', folder, folderUri)).toBe('')
  expect(getToolFileUri('/home/a/project/', folder, folderUri)).toBe('')
})
