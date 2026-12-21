import { afterEach, expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { addAttachment } from '../src/parts/AddAttachment/AddAttachment.ts'
import { addAttachments } from '../src/parts/AddAttachments/AddAttachments.ts'
import { carryAttachments, takeCarriedAttachments } from '../src/parts/CarriedAttachments/CarriedAttachments.ts'
import { isExplorerDirectory, rememberExplorerResource, resetExplorerResources } from '../src/parts/ExplorerResources/ExplorerResources.ts'
import { getAttachmentClassName } from '../src/parts/GetAttachmentClassName/GetAttachmentClassName.ts'
import { getAttachmentPath } from '../src/parts/GetAttachmentPath/GetAttachmentPath.ts'
import { addToClaudeCommandId, getExplorerMenuEntries } from '../src/parts/GetExplorerMenuEntries/GetExplorerMenuEntries.ts'
import { getPromptWithAttachments } from '../src/parts/GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { isFolderAttachment } from '../src/parts/IsFolderAttachment/IsFolderAttachment.ts'
import { renderComposerAttachments } from '../src/parts/RenderComposerAttachments/RenderComposerAttachments.ts'
import { renderEntryAttachments } from '../src/parts/RenderEntryAttachments/RenderEntryAttachments.ts'

const root = '/home/user/project'

afterEach(() => {
  resetExplorerResources()
})

test('gets the workspace relative path of a file', () => {
  expect(getAttachmentPath('file:///home/user/project/math.js', false, root)).toBe('math.js')
  expect(getAttachmentPath('file:///home/user/project/src/a%20b.js', false, root)).toBe('src/a b.js')
  expect(getAttachmentPath('/home/user/project/src/util.js', false, `${root}/`)).toBe('src/util.js')
})

test('gets folders with a trailing slash', () => {
  expect(getAttachmentPath('file:///home/user/project/src', true, root)).toBe('src/')
  expect(getAttachmentPath('file:///home/user/project/src/', true, root)).toBe('src/')
  expect(getAttachmentPath('file:///home/user/project/src/parts', true, root)).toBe('src/parts/')
})

test('gets no path for the workspace folder or outside of it', () => {
  expect(getAttachmentPath('file:///home/user/project', true, root)).toBe('')
  expect(getAttachmentPath('file:///home/user/project/', true, root)).toBe('')
  expect(getAttachmentPath('file:///home/user/other/a.js', false, root)).toBe('')
  expect(getAttachmentPath('file:///home/user/project-2/a.js', false, root)).toBe('')
  expect(getAttachmentPath('untitled:///1', false, root)).toBe('')
  expect(getAttachmentPath('file:///home/user/project/a.js', false, '')).toBe('')
  expect(getAttachmentPath('', false, root)).toBe('')
})

test('tells folder attachments from file attachments', () => {
  expect(isFolderAttachment('src/')).toBe(true)
  expect(isFolderAttachment('src/math.js')).toBe(false)
  expect(getAttachmentClassName('src/')).toBe('ClaudeAttachment ClaudeAttachmentFolder')
  expect(getAttachmentClassName('math.js')).toBe('ClaudeAttachment')
})

test('attaches the same file or folder once', () => {
  const attachments = addAttachments([], ['math.js', 'src/', 'math.js'])
  expect(attachments).toStrictEqual(['math.js', 'src/'])
  expect(addAttachments(attachments, ['src/', 'math.js'])).toBe(attachments)
  expect(addAttachment(attachments, 'math.js')).toBe(attachments)
  expect(addAttachment(attachments, 'src/')).toBe(attachments)
  // A file and the folder of the same name are different attachments.
  expect(addAttachment(attachments, 'src')).toStrictEqual(['math.js', 'src/', 'src'])
})

test('sends folders as @ mentions with a trailing slash', () => {
  expect(getPromptWithAttachments('Explain', ['math.js', 'src/', 'My Docs/'])).toBe('Explain\n\n@math.js @src/ @"My Docs/"')
})

test('offers Add to Claude in the Explorer for files and folders in the workspace', () => {
  const entry = { command: addToClaudeCommandId, id: 'addToClaude', label: 'Add to Claude' }
  expect(getExplorerMenuEntries({ isDirectory: false, uri: 'file:///home/user/project/math.js' }, root)).toStrictEqual([entry])
  expect(getExplorerMenuEntries({ isDirectory: true, uri: 'file:///home/user/project/src' }, root)).toStrictEqual([entry])
  expect(getExplorerMenuEntries({ isDirectory: true, uri: 'file:///home/user/project' }, root)).toStrictEqual([])
  expect(getExplorerMenuEntries({ isDirectory: false, uri: 'file:///tmp/a.js' }, root)).toStrictEqual([])
})

test('remembers which Explorer uris are folders', () => {
  expect(isExplorerDirectory('file:///home/user/project/src')).toBe(false)
  rememberExplorerResource('file:///home/user/project/src', true)
  rememberExplorerResource('file:///home/user/project/math.js', false)
  expect(isExplorerDirectory('file:///home/user/project/src')).toBe(true)
  expect(isExplorerDirectory('file:///home/user/project/math.js')).toBe(false)
  rememberExplorerResource('file:///home/user/project/src', false)
  expect(isExplorerDirectory('file:///home/user/project/src')).toBe(false)
})

test('forgets the oldest Explorer uris', () => {
  rememberExplorerResource('file:///first', true)
  for (let i = 0; i < 20; i++) {
    rememberExplorerResource(`file:///folder-${i}`, true)
  }
  expect(isExplorerDirectory('file:///first')).toBe(false)
  expect(isExplorerDirectory('file:///folder-19')).toBe(true)
})

const isChipClassName = (className: unknown): className is string =>
  className === 'ClaudeAttachment' || (typeof className === 'string' && className.startsWith('ClaudeAttachment '))

const getChipClassNames = (nodes: readonly TreeNode[]): readonly string[] =>
  nodes.flatMap((node) => [...(isChipClassName(node.node.className) ? [node.node.className] : []), ...getChipClassNames(node.children)])

test('renders folder chips with their own class', () => {
  expect(getChipClassNames(renderComposerAttachments(['math.js', 'src/']))).toStrictEqual([
    'ClaudeAttachment',
    'ClaudeAttachment ClaudeAttachmentFolder',
  ])
  expect(getChipClassNames(renderEntryAttachments(['src/']))).toStrictEqual(['ClaudeAttachment ClaudeAttachmentFolder'])
})

test('declares Add to Claude with its activation events', async () => {
  const manifest = JSON.parse(await readFile(new URL('../extension.json', import.meta.url), 'utf8'))
  const commands = manifest.commands.map((command: { readonly id: string }) => command.id)
  expect(commands).toContain(addToClaudeCommandId)
  // The Explorer asks the extension for its menu entries before it ran.
  expect(manifest.activation).toContain('onExplorerContextMenu')
  expect(manifest.activation).toContain(`onCommand:${addToClaudeCommandId}`)
})

test('carries the attachments of a closed Claude view to the next one once', () => {
  expect(takeCarriedAttachments()).toStrictEqual([])
  carryAttachments(['math.js', 'src/'])
  expect(takeCarriedAttachments()).toStrictEqual(['math.js', 'src/'])
  expect(takeCarriedAttachments()).toStrictEqual([])
})
