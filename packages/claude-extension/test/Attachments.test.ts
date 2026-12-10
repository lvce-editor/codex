import { expect, test } from '@jest/globals'
import {
  addAttachment,
  formatFileReference,
  getFileName,
  getPromptWithAttachments,
  getSelectedAddMenuItemId,
  insertMention,
  isAddMenuItemId,
  moveAddMenuSelection,
  removeAttachment,
} from '../src/parts/Attachments/Attachments.ts'

test('formats files as @ mentions and quotes paths with spaces', () => {
  expect(formatFileReference('src/main.ts')).toBe('@src/main.ts')
  expect(formatFileReference('docs/My Notes.md')).toBe('@"docs/My Notes.md"')
})

test('appends attachments to the prompt sent to the CLI', () => {
  expect(getPromptWithAttachments('Explain', [])).toBe('Explain')
  expect(
    getPromptWithAttachments('Explain', ['src/a.ts', 'docs/My Notes.md']),
  ).toBe('Explain\n\n@src/a.ts @"docs/My Notes.md"')
})

test('adds each file once and removes by index', () => {
  const attachments = addAttachment(addAttachment([], 'a.ts'), 'b.ts')
  expect(attachments).toEqual(['a.ts', 'b.ts'])
  expect(addAttachment(attachments, 'a.ts')).toBe(attachments)
  expect(addAttachment(attachments, '')).toBe(attachments)
  expect(removeAttachment(attachments, 0)).toEqual(['b.ts'])
  expect(removeAttachment(attachments, 5)).toEqual(['a.ts', 'b.ts'])
})

test('inserts a mention at the end of the prompt', () => {
  expect(insertMention('', 'a.ts')).toBe('@a.ts ')
  expect(insertMention('Explain', 'a.ts')).toBe('Explain @a.ts ')
  expect(insertMention('Explain ', 'a.ts')).toBe('Explain @a.ts ')
})

test('moves the add menu selection with wrap around', () => {
  expect(getSelectedAddMenuItemId(0)).toBe('attachFile')
  expect(moveAddMenuSelection(0, 1)).toBe(1)
  expect(getSelectedAddMenuItemId(moveAddMenuSelection(0, 1))).toBe(
    'mentionFile',
  )
  expect(moveAddMenuSelection(1, 1)).toBe(0)
  expect(moveAddMenuSelection(0, -1)).toBe(1)
  expect(isAddMenuItemId('attachFile')).toBe(true)
  expect(isAddMenuItemId('browseWeb')).toBe(false)
})

test('gets the file name of a path', () => {
  expect(getFileName('src/parts/a.ts')).toBe('a.ts')
  expect(getFileName('README.md')).toBe('README.md')
})
