import { expect, test } from '@jest/globals'
import { getToolDisplayName } from '../src/parts/GetToolDisplayName/GetToolDisplayName.ts'

test('built-in tools show a readable label', () => {
  expect(getToolDisplayName('WebFetch')).toBe('Web fetch')
  expect(getToolDisplayName('WebSearch')).toBe('Web search')
  expect(getToolDisplayName('NotebookEdit')).toBe('Edit notebook cell')
  expect(getToolDisplayName('TodoWrite')).toBe('Update todos')
  expect(getToolDisplayName('AskUserQuestion')).toBe('Question')
  expect(getToolDisplayName('ExitPlanMode')).toBe('Exit plan mode')
})

test('a built-in tool without a label is unchanged', () => {
  expect(getToolDisplayName('Read')).toBe('Read')
  expect(getToolDisplayName('Bash')).toBe('Bash')
})

test('an MCP tool shows its server and tool words', () => {
  expect(getToolDisplayName('mcp__github__create_issue')).toBe('GitHub MCP · create issue')
})

test('an MCP server without a special label is capitalized', () => {
  expect(getToolDisplayName('mcp__filesystem__read-file')).toBe('Filesystem MCP · read file')
})

test('an MCP tool name keeps its later double underscores as word separators', () => {
  expect(getToolDisplayName('mcp__github__list__issues')).toBe('GitHub MCP · list issues')
})

test('a malformed MCP name is unchanged', () => {
  expect(getToolDisplayName('mcp__')).toBe('mcp__')
  expect(getToolDisplayName('mcp__github')).toBe('mcp__github')
  expect(getToolDisplayName('mcp__github__')).toBe('mcp__github__')
  expect(getToolDisplayName('mcp____create_issue')).toBe('mcp____create_issue')
})

test('an unknown tool name is unchanged', () => {
  expect(getToolDisplayName('SomeNewTool')).toBe('SomeNewTool')
  expect(getToolDisplayName('')).toBe('')
})
