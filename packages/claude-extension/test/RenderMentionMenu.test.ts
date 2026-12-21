import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { renderMentionMenu } from '../src/parts/RenderMentionMenu/RenderMentionMenu.ts'

const createOpenState = (prompt: string, mentionFiles: readonly string[] | undefined): ClaudeViewState => ({
  ...createInitialState(),
  mentionFiles,
  prompt,
})

test('renders nothing while no @ is typed', () => {
  expect(renderMentionMenu(createOpenState('Explain', ['math.js']))).toStrictEqual([])
})

test('renders nothing until the files were read', () => {
  expect(renderMentionMenu(createOpenState('@', undefined))).toStrictEqual([])
})

test('says that no file was found', () => {
  const [menu] = renderMentionMenu(createOpenState('@zzz', ['math.js']))
  expect(menu.node).toMatchObject({ role: 'listbox' })
  expect(menu.children).toHaveLength(1)
  expect(menu.children[0].node).toMatchObject({ className: 'ClaudeMentionEmpty' })
  expect(menu.children[0].children[0].node).toMatchObject({ text: 'No files found' })
})

test('lists the matching files and highlights the matched part', () => {
  const [menu] = renderMentionMenu(createOpenState('@mat', ['README.md', 'math.js']))
  expect(menu.children).toHaveLength(1)
  const item = menu.children[0]
  expect(item.node).toMatchObject({ ariaSelected: true, name: 'mention:math.js', role: 'option' })
  const [, name] = item.children
  expect(name.children.map((child) => child.node.className)).toStrictEqual([undefined, 'ClaudeMentionItemMatch', undefined])
})
