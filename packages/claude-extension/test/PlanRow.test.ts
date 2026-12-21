import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock, PendingPlan, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { getPlanFileUri } from '../src/parts/GetPlanFileUri/GetPlanFileUri.ts'
import { getPlanRows } from '../src/parts/GetPlanRows/GetPlanRows.ts'
import { getPlanTitle } from '../src/parts/GetPlanTitle/GetPlanTitle.ts'
import { isPlanFilePath } from '../src/parts/IsPlanFilePath/IsPlanFilePath.ts'
import { renderTimeline } from '../src/parts/Render/Render.ts'
import { withPlanRows } from '../src/parts/WithPlanRows/WithPlanRows.ts'

type RenderedNode = Readonly<Record<string, unknown>>

const planPath = '/home/a/.claude/plans/add-multiply.md'

const plan = '# Add multiply\n\n1. Add `multiply` to math.js\n'

const tool = (id: string, name: string, input: Readonly<Record<string, unknown>>, extra: Partial<ToolBlock> = {}): ToolBlock => ({
  id,
  input: JSON.stringify(input),
  name,
  result: '',
  status: 'done',
  type: 'tool',
  ...extra,
})

const entry = (blocks: readonly OutputBlock[], id = 'run-1'): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: 'Plan how to add multiply',
  rateLimit: null,
  status: 'completed',
})

const pendingPlan = (toolUseId: string, planText: string, planFilePath: string): PendingPlan => ({
  plan: planText,
  planFilePath,
  requestId: 'request-1',
  toolUseId,
})

const render = (entries: readonly ClaudeEntry[], expandedTools: readonly string[] = []): readonly RenderedNode[] =>
  withPlanRows(entries, undefined).flatMap((item) => renderTimeline(item, expandedTools).flatMap(flatten))

const getTexts = (nodes: readonly RenderedNode[]): readonly string[] =>
  nodes.map((node) => node.text).filter((text): text is string => typeof text === 'string')

const findByClass = (nodes: readonly RenderedNode[], className: string): readonly RenderedNode[] =>
  nodes.filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('a file in .claude/plans is a plan file', () => {
  expect(isPlanFilePath(planPath)).toBe(true)
  expect(isPlanFilePath(String.raw`C:\Users\a\.claude\plans\add-multiply.md`)).toBe(true)
  expect(isPlanFilePath('.claude/plans/add-multiply.md')).toBe(true)
})

test('other files are no plan files', () => {
  expect(isPlanFilePath('/home/a/project/plans/add-multiply.md')).toBe(false)
  expect(isPlanFilePath('/home/a/.claude/plans/add-multiply.txt')).toBe(false)
  expect(isPlanFilePath('/home/a/.claude/plans/nested/add-multiply.md')).toBe(false)
  expect(isPlanFilePath('/home/a/my.claude/plans/add-multiply.md')).toBe(false)
  expect(isPlanFilePath('')).toBe(false)
})

test('the title of a plan is its first heading', () => {
  expect(getPlanTitle(plan, planPath)).toBe('Add multiply')
  expect(getPlanTitle('Intro\n\n## Add `multiply` to math.js ##\n# Later', planPath)).toBe('Add `multiply` to math.js')
  expect(getPlanTitle('### C# support', planPath)).toBe('C# support')
})

test('a heading in a code block is no title', () => {
  expect(getPlanTitle('```sh\n# install\n```\n# Add multiply', planPath)).toBe('Add multiply')
})

test('a plan without a heading uses the file name', () => {
  expect(getPlanTitle('Add multiply to math.js', planPath)).toBe('add-multiply.md')
  expect(getPlanTitle('#hashtag is no heading\n#', String.raw`C:\a\.claude\plans\b.md`)).toBe('b.md')
  expect(getPlanTitle('No heading', '')).toBe('')
})

test('the plan row uses the plan and the file of the tool input', () => {
  const rows = getPlanRows([entry([tool('plan-1', 'ExitPlanMode', { plan, planFilePath: planPath })])], undefined)
  expect(rows['plan-1']).toStrictEqual({ path: planPath, title: 'Add multiply' })
})

test('the plan row of an empty tool input uses the plan that waits for the approval', () => {
  const pending = pendingPlan('plan-1', '# Pending plan', planPath)
  const rows = getPlanRows([entry([tool('plan-1', 'ExitPlanMode', {})])], pending)
  expect(rows['plan-1']).toStrictEqual({ path: planPath, title: 'Pending plan' })
})

test('the plan row of an empty tool input uses the plan file that Claude wrote and edited before', () => {
  const entries = [
    entry([tool('write-1', 'Write', { content: plan, file_path: planPath })], 'run-1'),
    entry(
      [
        tool('edit-1', 'Edit', { file_path: planPath, new_string: '# Add multiply and divide', old_string: '# Add multiply' }),
        tool('plan-1', 'ExitPlanMode', {}),
      ],
      'run-2',
    ),
  ]
  expect(getPlanRows(entries, undefined)['plan-1']).toStrictEqual({ path: planPath, title: 'Add multiply and divide' })
})

test('a failed write of the plan file and writes of other files are ignored', () => {
  const entries = [
    entry([
      tool('write-1', 'Write', { content: plan, file_path: planPath }),
      tool('write-2', 'Write', { content: '# Wrong', file_path: '/home/a/.claude/plans/other.md' }, { status: 'error' }),
      tool('write-3', 'Write', { content: '# Readme', file_path: '/home/a/project/README.md' }),
      tool('plan-1', 'ExitPlanMode', {}),
    ]),
  ]
  expect(getPlanRows(entries, undefined)['plan-1']).toStrictEqual({ path: planPath, title: 'Add multiply' })
})

test('a plan row without any plan has no title', () => {
  const entries = [entry([tool('plan-1', 'ExitPlanMode', {})])]
  expect(getPlanRows(entries, undefined)['plan-1']).toStrictEqual({ path: '', title: '' })
})

test('the uri of a plan file is a file uri, also outside of the workspace', () => {
  expect(getPlanFileUri(planPath, '/home/a/project', 'file:///home/a/project')).toBe('file:///home/a/.claude/plans/add-multiply.md')
  expect(getPlanFileUri('/home/a b/.claude/plans/x#1.md', '', '')).toBe('file:///home/a%20b/.claude/plans/x%231.md')
  expect(getPlanFileUri(String.raw`C:\Users\a\.claude\plans\x.md`, '', '')).toBe('file:///C:/Users/a/.claude/plans/x.md')
  expect(getPlanFileUri('plans/x.md', '/home/a/project', 'file:///home/a/project')).toBe('file:///home/a/project/plans/x.md')
  expect(getPlanFileUri('plans/x.md', '', '')).toBe('')
})

test('withPlanRows keeps the turns without a plan', () => {
  const entries = [entry([tool('read-1', 'Read', { file_path: 'a.ts' })])]
  expect(withPlanRows(entries, undefined)).toBe(entries)
  const withPlan = [entries[0], entry([tool('plan-1', 'ExitPlanMode', { plan })], 'run-2')]
  const result = withPlanRows(withPlan, undefined)
  expect(result[0]).toBe(withPlan[0])
  expect(result[1]).not.toBe(withPlan[1])
})

test('ExitPlanMode renders a "Claude\'s plan" row with the title that opens the plan', () => {
  const nodes = render([entry([tool('plan-1', 'ExitPlanMode', { plan, planFilePath: planPath })])])
  const row = findByClass(nodes, 'ClaudePlanRow')
  const title = findByClass(nodes, 'ClaudePlanRowTitle')
  expect(row).toHaveLength(1)
  expect(getTexts(nodes)).toContain("Claude's plan")
  expect(getTexts(nodes)).not.toContain('Exit plan mode')
  expect(title).toHaveLength(1)
  expect(title[0]).toMatchObject({ name: 'openToolFile:plan-1', title: planPath })
  expect(getTexts(nodes)).toContain('Add multiply')
})

test('a plan row without a plan file shows the title as text', () => {
  const nodes = render([entry([tool('plan-1', 'ExitPlanMode', { plan })])])
  const title = findByClass(nodes, 'ClaudePlanRowTitle')
  expect(title).toHaveLength(1)
  expect(title[0].name).toBeUndefined()
})

test('a plan row keeps the result, such as that the user keeps planning', () => {
  const nodes = render([entry([tool('plan-1', 'ExitPlanMode', { plan }, { result: 'The user wants to keep planning', status: 'error' })])])
  expect(findByClass(nodes, 'ClaudeToolResult')).toHaveLength(1)
})

test('the Write of the plan file is collapsed to "Write plan +N"', () => {
  const nodes = render([entry([tool('write-1', 'Write', { content: plan, file_path: planPath })])])
  const texts = getTexts(nodes)
  expect(findByClass(nodes, 'ClaudePlanWriteCall')).toHaveLength(1)
  expect(texts).toContain('Write')
  expect(texts).toContain('plan')
  expect(texts).toContain('+3')
  expect(texts).not.toContain(planPath)
  expect(findByClass(nodes, 'ClaudeWritePreview')).toHaveLength(0)
  expect(findByClass(nodes, 'ClaudePlanWriteToggle')[0]).toMatchObject({ ariaExpanded: false, name: 'toggleTool:write-1' })
})

test('the expanded Write of the plan file shows the plan', () => {
  const nodes = render([entry([tool('write-1', 'Write', { content: plan, file_path: planPath })])], ['write-1'])
  expect(findByClass(nodes, 'ClaudePlanWriteToggle')[0]).toMatchObject({ ariaExpanded: true })
  expect(findByClass(nodes, 'ClaudeDiffLineAdded')).toHaveLength(3)
})

test('a Write of another file still shows its content', () => {
  const nodes = render([entry([tool('write-1', 'Write', { content: plan, file_path: '/home/a/project/PLAN.md' })])])
  expect(findByClass(nodes, 'ClaudePlanWriteCall')).toHaveLength(0)
  expect(findByClass(nodes, 'ClaudeDiffLineAdded')).toHaveLength(3)
})
