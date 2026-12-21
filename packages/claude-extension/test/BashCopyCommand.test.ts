import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getBashCopyText } from '../src/parts/GetBashCopyText/GetBashCopyText.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'
import { copyCommandLabel, copyCommandPrefix } from '../src/parts/RenderBashCopyButton/RenderBashCopyButton.ts'

const createTool = (overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'tool-1',
  input: '{"command":"npm test"}',
  name: 'Bash',
  result: 'ok',
  status: 'done',
  type: 'tool',
  ...overrides,
})

const createState = (block: ToolBlock): ClaudeViewState => {
  const entry: ClaudeEntry = {
    blocks: [block],
    error: '',
    errorDetail: '',
    errorKind: '',
    id: 'run-1',
    output: '',
    prompt: 'Run tests',
    rateLimit: null,
    status: 'completed',
  }
  return { ...createInitialState(), entries: [entry] }
}

const getCopyButtons = (state: Readonly<ClaudeViewState>): readonly Readonly<Record<string, unknown>>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes('ClaudeBashCopyButton'))

test('copies the whole command of a Bash call', () => {
  expect(getBashCopyText('Bash', '{"command":"git status --short"}')).toBe('git status --short')
  expect(getBashCopyText('Bash', '{"command":"git log -5","description":"Count commits"}')).toBe('git log -5')
})

test('copies a multi-line command unchanged', () => {
  const command = 'cat <<EOF > a.txt\n  indented line\n\nlast line\nEOF'
  expect(getBashCopyText('Bash', JSON.stringify({ command }))).toBe(command)
})

test('copies a long command without truncating it', () => {
  const command = `echo ${'x'.repeat(500)}`
  expect(getBashCopyText('Bash', JSON.stringify({ command }))).toBe(command)
})

test('has nothing to copy for other tools or without a command', () => {
  expect(getBashCopyText('Read', '{"command":"ls","file_path":"/a.ts"}')).toBe('')
  expect(getBashCopyText('Bash', '{"description":"Run"}')).toBe('')
  expect(getBashCopyText('Bash', '{"command":')).toBe('')
  expect(getBashCopyText('Bash', '{"command":42}')).toBe('')
  expect(getBashCopyText('Bash', '')).toBe('')
})

test('a Bash card has a Copy command button named for its tool call', () => {
  const buttons = getCopyButtons(createState(createTool({ id: 'tool-7' })))
  expect(buttons).toHaveLength(1)
  expect(buttons[0]).toMatchObject({
    ariaLabel: copyCommandLabel,
    name: `${copyCommandPrefix}tool-7`,
    onClick: 'handleClick',
    title: copyCommandLabel,
  })
})

test('failed and running Bash cards also have the button', () => {
  const failed = createState(createTool({ result: 'Permission denied', status: 'error' }))
  const running = createState(createTool({ result: '', status: 'running' }))
  expect(getCopyButtons(failed)).toHaveLength(1)
  expect(getCopyButtons(running)).toHaveLength(1)
})

test('other tools and a Bash card without a command have no button', () => {
  const glob = createState(createTool({ input: '{"pattern":"*.ts"}', name: 'Glob' }))
  const streaming = createState(createTool({ input: '{"command":', status: 'running' }))
  expect(getCopyButtons(glob)).toHaveLength(0)
  expect(getCopyButtons(streaming)).toHaveLength(0)
})
