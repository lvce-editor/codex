import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { renderCodeBlock } from '../src/parts/RenderCodeBlock/RenderCodeBlock.ts'

const nodes = (lines: readonly string[]): readonly Readonly<Record<string, unknown>>[] => flatten(renderCodeBlock(lines))

const types = (lines: readonly string[]): readonly unknown[] =>
  nodes(lines)
    .map((node: Readonly<Record<string, unknown>>) => node.type)
    .filter((type) => type !== VirtualDomElements.Text)

const text = (lines: readonly string[]): string =>
  nodes(lines)
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
    .map((node: Readonly<Record<string, unknown>>) => node.text)
    .join('')

test('renders each line as a code line inside the code block', () => {
  expect(types(['const a = 1', 'const b = 2'])).toEqual([
    VirtualDomElements.Pre,
    VirtualDomElements.Code,
    VirtualDomElements.Span,
    VirtualDomElements.Span,
  ])
  expect(nodes(['const a = 1'])[0]).toMatchObject({ className: 'ClaudeCodeBlock', type: VirtualDomElements.Pre })
})

test('the text of a block is exactly the source lines, without inserted newlines or markers', () => {
  const lines = ['$ npm test', '', 'a'.repeat(300)]
  expect(text(lines)).toBe(lines.join(''))
  expect(text(lines)).not.toContain('\n')
  expect(text(lines)).not.toContain('↪')
})

test('an empty block renders no lines', () => {
  expect(types([])).toEqual([VirtualDomElements.Pre, VirtualDomElements.Code])
})

const classNames = (lines: readonly string[], language: string): readonly unknown[] =>
  flatten(renderCodeBlock(lines, language))
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Span)
    .map((node: Readonly<Record<string, unknown>>) => node.className)

test('diff blocks mark added and removed lines and keep the text of each line', () => {
  const lines = ['+added', '-removed', '+++ b/file.ts', '--- a/file.ts', '@@ -1 +1 @@', ' context', '']
  expect(classNames(lines, 'diff')).toEqual([
    'ClaudeCodeLine ClaudeCodeLineAdded',
    'ClaudeCodeLine ClaudeCodeLineRemoved',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
  ])
  expect(text(lines)).toBe(lines.join(''))
})

test('other languages and blocks without a language do not mark lines', () => {
  const lines = ['-const a = 1', '+const a = 2']
  expect(classNames(lines, 'js')).toEqual(['ClaudeCodeLine', 'ClaudeCodeLine'])
  expect(classNames(lines, '')).toEqual(['ClaudeCodeLine', 'ClaudeCodeLine'])
})
