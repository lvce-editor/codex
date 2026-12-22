import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { addAttachment } from '../src/parts/AddAttachment/AddAttachment.ts'
import { defaultSettings } from '../src/parts/ClaudeSettings/ClaudeSettings.ts'
import { formatLineRange } from '../src/parts/FormatLineRange/FormatLineRange.ts'
import { getActiveContextFile } from '../src/parts/GetActiveContextFile/GetActiveContextFile.ts'
import { getPromptWithAttachments } from '../src/parts/GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getSelectionLabel } from '../src/parts/GetSelectionLabel/GetSelectionLabel.ts'
import { getSelectionLines } from '../src/parts/GetSelectionLines/GetSelectionLines.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('gets no lines without a selection', () => {
  expect(getSelectionLines([])).toStrictEqual([])
  expect(getSelectionLines([1, 2, 3])).toStrictEqual([])
  expect(getSelectionLines([3, 4, 3, 4])).toStrictEqual([])
})

test('gets the first and last selected line, counted from one', () => {
  expect(getSelectionLines([0, 0, 0, 5])).toStrictEqual([1, 1])
  expect(getSelectionLines([4, 2, 9, 1])).toStrictEqual([5, 10])
  // Backwards selections.
  expect(getSelectionLines([9, 1, 4, 2])).toStrictEqual([5, 10])
  expect(getSelectionLines([4, 9, 4, 2])).toStrictEqual([5, 5])
  // A selection that ends at the start of a line does not include that line.
  expect(getSelectionLines([4, 3, 5, 0])).toStrictEqual([5, 5])
  expect(getSelectionLines([10, 0, 4, 0])).toStrictEqual([5, 10])
})

test('gets the lines of the first of several selections', () => {
  expect(getSelectionLines([2, 0, 2, 4, 7, 0, 9, 3])).toStrictEqual([3, 3])
  // An empty first selection, such as a second cursor, selects nothing.
  expect(getSelectionLines([2, 4, 2, 4, 7, 0, 9, 3])).toStrictEqual([])
})

test('formats the line range of an @ mention', () => {
  expect(formatLineRange(0, 0)).toBe('')
  expect(formatLineRange(5, 5)).toBe('#L5')
  expect(formatLineRange(5, 10)).toBe('#L5-10')
})

test('labels the number of selected lines', () => {
  expect(getSelectionLabel(0, 0)).toBe('')
  expect(getSelectionLabel(3, 3)).toBe('1 line selected')
  expect(getSelectionLabel(1, 3)).toBe('3 lines selected')
})

test('sends the active file with the range of the selected lines', () => {
  const state = { activeFile: 'src/math.js', activeFileDismissed: false, activeSelectionEnd: 3, activeSelectionStart: 1, settings: defaultSettings }
  expect(getActiveContextFile(state)).toBe('src/math.js#L1-3')
  expect(getActiveContextFile({ ...state, activeSelectionEnd: 2, activeSelectionStart: 2 })).toBe('src/math.js#L2')
  expect(getActiveContextFile({ ...state, activeFileDismissed: true })).toBe('')
  expect(getActiveContextFile({ ...state, settings: { ...defaultSettings, attachOpenFile: false } })).toBe('')
  expect(getActiveContextFile({ ...state, activeFile: '' })).toBe('')
  const attachments = addAttachment([], getActiveContextFile(state))
  expect(getPromptWithAttachments('Explain', attachments)).toBe('Explain\n\n@src/math.js#L1-3')
})

test('renders the number of selected lines in the chip of the active file', () => {
  const state = { ...createInitialState(), activeFile: 'src/math.js', activeSelectionEnd: 3, activeSelectionStart: 3 }
  expect(findByClass(state, 'ClaudeActiveSelection')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeActiveFile')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeActiveSelectionLabel')[0]).toStrictEqual(expect.objectContaining({ title: 'src/math.js#L3' }))
  expect(render(state)).toContainEqual(expect.objectContaining({ text: '1 line selected' }))
  expect(findByClass(state, 'ClaudeAttachmentRemove')[0]).toStrictEqual(
    expect.objectContaining({ name: 'dismissActiveFile', title: 'Do not send math.js#L3' }),
  )
  const several = { ...state, activeSelectionStart: 1 }
  expect(render(several)).toContainEqual(expect.objectContaining({ text: '3 lines selected' }))
})

test('renders the file name without selected lines, and no chip when dismissed', () => {
  const state = { ...createInitialState(), activeFile: 'src/math.js', activeSelectionEnd: 3, activeSelectionStart: 1 }
  const cleared = { ...state, activeSelectionEnd: 0, activeSelectionStart: 0 }
  expect(findByClass(cleared, 'ClaudeActiveSelection')).toHaveLength(0)
  expect(render(cleared)).toContainEqual(expect.objectContaining({ text: 'math.js' }))
  expect(findByClass({ ...state, activeFileDismissed: true }, 'ClaudeActiveFile')).toHaveLength(0)
  expect(findByClass({ ...state, settings: { ...state.settings, attachOpenFile: false } }, 'ClaudeActiveFile')).toHaveLength(0)
})
