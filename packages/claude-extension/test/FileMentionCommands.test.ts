import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getSelectionLineRange } from '../src/parts/GetSelectionLineRange/GetSelectionLineRange.ts'
import { getWorkspaceRelativePath } from '../src/parts/GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { insertMention } from '../src/parts/InsertMention/InsertMention.ts'
import { render } from '../src/parts/Render/Render.ts'

test('gets no line range without a selection', () => {
  expect(getSelectionLineRange([])).toBe('')
  expect(getSelectionLineRange([3, 4, 3, 4])).toBe('')
})

test('gets the line of a selection within one line', () => {
  expect(getSelectionLineRange([0, 0, 0, 5])).toBe('#L1')
  expect(getSelectionLineRange([4, 2, 4, 9])).toBe('#L5')
})

test('gets the lines of a selection over several lines', () => {
  expect(getSelectionLineRange([4, 2, 9, 1])).toBe('#L5-10')
  // A selection that was made backwards.
  expect(getSelectionLineRange([9, 1, 4, 2])).toBe('#L5-10')
  expect(getSelectionLineRange([4, 9, 4, 2])).toBe('#L5')
})

test('leaves out the line where a selection ends at its start', () => {
  expect(getSelectionLineRange([4, 0, 10, 0])).toBe('#L5-10')
  expect(getSelectionLineRange([4, 3, 5, 0])).toBe('#L5')
  expect(getSelectionLineRange([10, 0, 4, 0])).toBe('#L5-10')
})

test('uses only the first selection', () => {
  expect(getSelectionLineRange([0, 0, 0, 1, 7, 0, 9, 3])).toBe('#L1')
})

test('inserts a mention of the active file with its lines', () => {
  const path = getWorkspaceRelativePath('file:///home/user/project/src/math.js', '/home/user/project')
  expect(insertMention('Explain', `${path}${getSelectionLineRange([1, 0, 2, 4])}`)).toBe('Explain @src/math.js#L2-3 ')
  expect(insertMention('', 'math.js')).toBe('@math.js ')
})

test('declares the focus and mention commands with their keybindings', async () => {
  const manifest = JSON.parse(await readFile(new URL('../extension.json', import.meta.url), 'utf8'))
  const commands = manifest.commands.map((command: { readonly id: string }) => command.id)
  expect(commands).toContain('claude.focusInput')
  expect(commands).toContain('claude.insertMention')
  // The commands work before the Claude view was opened.
  expect(manifest.activation).toContain('onCommand:claude.focusInput')
  expect(manifest.activation).toContain('onCommand:claude.insertMention')
  expect(manifest.keybindings).toContainEqual({ command: 'claude.focusInput', key: 'Ctrl+Escape' })
  expect(manifest.keybindings).toContainEqual({ command: 'claude.insertMention', key: 'Alt+K' })
})

const findPrompt = (state: Readonly<ClaudeViewState>): Record<string, unknown> | undefined => render(state).find((node) => node.name === 'prompt')

test('gives the prompt field a new revision when the view replaces its text', () => {
  const state = { ...createInitialState(), prompt: 'Explain' }
  expect(findPrompt(state)).not.toHaveProperty('data-prompt-revision')
  expect(findPrompt({ ...state, prompt: 'Explain @math.js ', promptRevision: 1 })).toStrictEqual(
    expect.objectContaining({ 'data-prompt-revision': '1', value: 'Explain @math.js ' }),
  )
})
