import { expect, test } from '@jest/globals'
import { addAttachment } from '../src/parts/AddAttachment/AddAttachment.ts'
import { addMenuItems, openedAddMenu } from '../src/parts/Attachments/Attachments.ts'
import { formatFileReference } from '../src/parts/FormatFileReference/FormatFileReference.ts'
import { getFileName } from '../src/parts/GetFileName/GetFileName.ts'
import { getPromptWithAttachments } from '../src/parts/GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getSelectedAddMenuItemId } from '../src/parts/GetSelectedAddMenuItemId/GetSelectedAddMenuItemId.ts'
import { insertMention } from '../src/parts/InsertMention/InsertMention.ts'
import { isAddMenuItemId } from '../src/parts/IsAddMenuItemId/IsAddMenuItemId.ts'
import { moveAddMenuSelection } from '../src/parts/MoveAddMenuSelection/MoveAddMenuSelection.ts'
import { removeAttachment } from '../src/parts/RemoveAttachment/RemoveAttachment.ts'

test('formats files as @ mentions and quotes paths with spaces', () => {
  expect(formatFileReference('src/main.ts')).toBe('@src/main.ts')
  expect(formatFileReference('docs/My Notes.md')).toBe('@"docs/My Notes.md"')
})

test('appends attachments to the prompt sent to the CLI', () => {
  expect(getPromptWithAttachments('Explain', [])).toBe('Explain')
  expect(getPromptWithAttachments('Explain', ['src/a.ts', 'docs/My Notes.md'])).toBe('Explain\n\n@src/a.ts @"docs/My Notes.md"')
})

test('adds each file once and removes by index', () => {
  const attachments = addAttachment(addAttachment([], 'a.ts'), 'b.ts')
  expect(attachments).toStrictEqual(['a.ts', 'b.ts'])
  expect(addAttachment(attachments, 'a.ts')).toBe(attachments)
  expect(addAttachment(attachments, '')).toBe(attachments)
  expect(removeAttachment(attachments, 0)).toStrictEqual(['b.ts'])
  expect(removeAttachment(attachments, 5)).toStrictEqual(['a.ts', 'b.ts'])
})

test('inserts a mention at the end of the prompt', () => {
  expect(insertMention('', 'a.ts')).toBe('@a.ts ')
  expect(insertMention('Explain', 'a.ts')).toBe('Explain @a.ts ')
  expect(insertMention('Explain ', 'a.ts')).toBe('Explain @a.ts ')
})

test('moves the add menu selection with wrap around', () => {
  expect(getSelectedAddMenuItemId(0)).toBe('attachFile')
  expect(moveAddMenuSelection(0, 1)).toBe(1)
  expect(getSelectedAddMenuItemId(moveAddMenuSelection(0, 1))).toBe('mentionFile')
  expect(moveAddMenuSelection(1, 1)).toBe(0)
  expect(moveAddMenuSelection(0, -1)).toBe(1)
  expect(isAddMenuItemId('attachFile')).toBe(true)
  expect(isAddMenuItemId('browseWeb')).toBe(false)
})

test('opens the add menu without a highlighted item until an arrow key is pressed', () => {
  expect(openedAddMenu.selectedIndex).toBe(-1)
  expect(getSelectedAddMenuItemId(-1)).toBeUndefined()
  expect(moveAddMenuSelection(-1, 0)).toBe(-1)
  // ArrowDown highlights the first item, ArrowUp the last one.
  expect(moveAddMenuSelection(-1, 1)).toBe(0)
  expect(moveAddMenuSelection(-1, -1)).toBe(1)
  expect(getSelectedAddMenuItemId(5)).toBe('mentionFile')
})

test('describes where the files of the add menu come from', () => {
  expect(addMenuItems.map((item) => [item.label, item.description])).toStrictEqual([
    ['Attach file', 'From your computer'],
    ['Mention file', 'From this project'],
  ])
})

test('gets the file name of a path', () => {
  expect(getFileName('src/parts/a.ts')).toBe('a.ts')
  expect(getFileName('README.md')).toBe('README.md')
})
