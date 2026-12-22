import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { addAttachment } from '../src/parts/AddAttachment/AddAttachment.ts'
import { defaultSettings } from '../src/parts/ClaudeSettings/ClaudeSettings.ts'
import { getActiveContextFile } from '../src/parts/GetActiveContextFile/GetActiveContextFile.ts'
import { getPromptWithAttachments } from '../src/parts/GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getWorkspaceRelativePath } from '../src/parts/GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('gets the workspace relative path of an editor uri', () => {
  expect(getWorkspaceRelativePath('memfs:///workspace/math.js', 'memfs:///workspace')).toBe('math.js')
  expect(getWorkspaceRelativePath('memfs:///workspace/src/math.js', 'memfs:///workspace/')).toBe('src/math.js')
  expect(getWorkspaceRelativePath('/home/user/project/src/a.ts', '/home/user/project')).toBe('src/a.ts')
  expect(getWorkspaceRelativePath('file:///home/user/project/src/a.ts', '/home/user/project')).toBe('src/a.ts')
  expect(getWorkspaceRelativePath('/home/user/project/a.ts', 'file:///home/user/project')).toBe('a.ts')
  expect(getWorkspaceRelativePath('file:///home/user/project/My%20Notes.md', 'file:///home/user/project')).toBe('My Notes.md')
  expect(getWorkspaceRelativePath(String.raw`C:\project\src\a.ts`, String.raw`C:\project`)).toBe('src/a.ts')
  // Lvce Editor turns file:///C:/project into the workspace path C:/project.
  expect(getWorkspaceRelativePath('file:///C:/Users/runner/test-1/math.js', 'C:/Users/runner/test-1')).toBe('math.js')
  expect(getWorkspaceRelativePath('file:///c%3A/project/src/a.ts', String.raw`C:\project`)).toBe('src/a.ts')
  expect(getWorkspaceRelativePath(String.raw`C:\project\a.ts`, 'file:///C:/project')).toBe('a.ts')
})

test('gets no path for untitled editors and files outside of the workspace', () => {
  expect(getWorkspaceRelativePath('untitled:///1', 'memfs:///workspace')).toBe('')
  expect(getWorkspaceRelativePath('', 'memfs:///workspace')).toBe('')
  expect(getWorkspaceRelativePath('memfs:///workspace/math.js', '')).toBe('')
  expect(getWorkspaceRelativePath('memfs:///workspace-2/math.js', 'memfs:///workspace')).toBe('')
  expect(getWorkspaceRelativePath('memfs:///workspace', 'memfs:///workspace')).toBe('')
  expect(getWorkspaceRelativePath('memfs:///workspace/src/', 'memfs:///workspace')).toBe('')
  expect(getWorkspaceRelativePath('/tmp/other/a.ts', '/home/user/project')).toBe('')
  expect(getWorkspaceRelativePath('file:///D:/project/a.ts', 'C:/project')).toBe('')
})

test('sends the active file unless it was dismissed or the setting is off', () => {
  const state = { activeFile: 'src/math.js', activeFileDismissed: false, activeSelectionEnd: 0, activeSelectionStart: 0, settings: defaultSettings }
  expect(getActiveContextFile(state)).toBe('src/math.js')
  expect(getActiveContextFile({ ...state, activeFileDismissed: true })).toBe('')
  expect(getActiveContextFile({ ...state, settings: { ...defaultSettings, attachOpenFile: false } })).toBe('')
  expect(getActiveContextFile({ ...state, activeFile: '' })).toBe('')
})

test('adds the active file to the attachments of the prompt once', () => {
  const attachments = addAttachment(
    ['README.md'],
    getActiveContextFile({
      activeFile: 'math.js',
      activeFileDismissed: false,
      activeSelectionEnd: 0,
      activeSelectionStart: 0,
      settings: defaultSettings,
    }),
  )
  expect(attachments).toStrictEqual(['README.md', 'math.js'])
  expect(addAttachment(attachments, 'math.js')).toBe(attachments)
  expect(getPromptWithAttachments('Explain', attachments)).toBe('Explain\n\n@README.md @math.js')
  const dismissed = getActiveContextFile({
    activeFile: 'math.js',
    activeFileDismissed: true,
    activeSelectionEnd: 0,
    activeSelectionStart: 0,
    settings: defaultSettings,
  })
  expect(getPromptWithAttachments('Explain', addAttachment([], dismissed))).toBe('Explain')
})

test('renders a dismissible chip of the active file in the composer footer', () => {
  const state = { ...createInitialState(), activeFile: 'src/math.js' }
  const chips = findByClass(state, 'ClaudeActiveFile')
  expect(chips).toHaveLength(1)
  expect(findByClass(state, 'ClaudeActiveFileLabel')[0]).toStrictEqual(expect.objectContaining({ title: 'src/math.js' }))
  expect(render(state)).toContainEqual(expect.objectContaining({ text: 'math.js' }))
  expect(findByClass(state, 'ClaudeAttachmentRemove')[0]).toStrictEqual(
    expect.objectContaining({ name: 'dismissActiveFile', title: 'Do not send math.js' }),
  )
  // The chip is not one of the attachments above the prompt.
  expect(findByClass(state, 'ClaudeComposerAttachments')).toHaveLength(0)
})

test('renders no chip without a workspace file, when dismissed or when the setting is off', () => {
  const state = { ...createInitialState(), activeFile: 'math.js' }
  expect(findByClass({ ...state, activeFile: '' }, 'ClaudeActiveFile')).toHaveLength(0)
  expect(findByClass({ ...state, activeFileDismissed: true }, 'ClaudeActiveFile')).toHaveLength(0)
  expect(findByClass({ ...state, settings: { ...state.settings, attachOpenFile: false } }, 'ClaudeActiveFile')).toHaveLength(0)
})
