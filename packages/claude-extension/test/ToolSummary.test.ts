import { expect, test } from '@jest/globals'
import { getToolSummary } from '../src/parts/GetToolSummary/GetToolSummary.ts'

const cwd = '/home/u/proj'

test('shows the description of a Bash call, or its command without one', () => {
  expect(getToolSummary('Bash', '{"command":"npm test","description":"Run"}')).toBe('Run')
  expect(getToolSummary('Bash', '{"command":"npm test"}')).toBe('npm test')
  expect(getToolSummary('Bash', '{"command":"npm test","description":""}')).toBe('npm test')
})

test('shows file tools relative to the workspace folder', () => {
  expect(getToolSummary('Read', '{"file_path":"/home/u/proj/src/a.ts"}', cwd)).toBe('src/a.ts')
  expect(getToolSummary('Edit', '{"file_path":"/home/u/proj/src/a.ts"}', 'file:///home/u/proj/')).toBe('src/a.ts')
  expect(getToolSummary('Write', '{"file_path":"/home/u/proj/b.ts"}', cwd)).toBe('b.ts')
  expect(getToolSummary('MultiEdit', '{"file_path":"/home/u/proj/c.ts","edits":[]}', cwd)).toBe('c.ts')
  expect(getToolSummary('NotebookEdit', '{"notebook_path":"/home/u/proj/n.ipynb"}', cwd)).toBe('n.ipynb')
})

test('shows the absolute path of a file outside the workspace or without a workspace', () => {
  expect(getToolSummary('Read', '{"file_path":"/etc/a.ts"}', cwd)).toBe('/etc/a.ts')
  expect(getToolSummary('Read', '{"file_path":"/home/u/proj-other/a.ts"}', cwd)).toBe('/home/u/proj-other/a.ts')
  expect(getToolSummary('Read', '{"file_path":"/home/u/proj/src/a.ts"}')).toBe('/home/u/proj/src/a.ts')
})

test('shows the pattern and the path of Grep and the pattern of Glob', () => {
  expect(getToolSummary('Grep', '{"pattern":"TODO","path":"/home/u/proj/src"}', cwd)).toBe('TODO in src')
  expect(getToolSummary('Grep', '{"pattern":"TODO"}', cwd)).toBe('TODO')
  expect(getToolSummary('Glob', '{"pattern":"**/*.ts"}', cwd)).toBe('**/*.ts')
  expect(getToolSummary('Glob', '{"pattern":"*.ts","path":"/home/u/proj"}', cwd)).toBe('*.ts in /home/u/proj')
})

test('shows the description of an Agent call and the host of a WebFetch call', () => {
  expect(getToolSummary('Agent', '{"description":"Find tests","prompt":"Long prompt","subagent_type":"general-purpose"}')).toBe('Find tests')
  expect(getToolSummary('Task', '{"description":"Old name"}')).toBe('Old name')
  expect(getToolSummary('WebFetch', '{"url":"https://example.com/a/b?x=1"}')).toBe('example.com')
  expect(getToolSummary('WebFetch', '{"url":"not a url"}')).toBe('not a url')
})

test('falls back to the first known field or string of other tools', () => {
  expect(getToolSummary('Unknown', '{"other":"value"}')).toBe('value')
  expect(getToolSummary('Unknown', '{"file_path":"/src/a.ts","limit":10}')).toBe('/src/a.ts')
  expect(getToolSummary('Read', '{"limit":10}')).toBe('')
  expect(getToolSummary('Unknown', '{"command":"a\\nb"}')).toBe('a…')
})

test('shows no summary for malformed or empty input', () => {
  expect(getToolSummary('Bash', '{"command":')).toBe('')
  expect(getToolSummary('Read', '{"file_path":"/home/u/proj/a', cwd)).toBe('')
  expect(getToolSummary('Unknown', '')).toBe('')
})
