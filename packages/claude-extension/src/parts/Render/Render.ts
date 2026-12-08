import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry, RunStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import {
  div,
  element,
  flatten,
  paragraph,
  span,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'

export interface ClaudeViewState {
  activeRunId: string
  cwd: string
  entries: readonly ClaudeEntry[]
  error: string
  prompt: string
  sessionId: string
  starting: boolean
  stopping: boolean
}

const statusLabels: Readonly<Record<RunStatus, string>> = {
  completed: 'Done',
  failed: 'Failed',
  running: 'Running…',
  stopped: 'Stopped',
}

export const isBusy = (state: Readonly<ClaudeViewState>): boolean =>
  state.starting || Boolean(state.activeRunId)

const button = (name: string, label: string, className: string): TreeNode =>
  element(VirtualDomElements.Button, className, [textNode(label)], {
    name,
    onClick: 'handleClick',
    title: label,
  })

const renderHeader = (): TreeNode =>
  element(VirtualDomElements.Header, 'ClaudeHeader', [
    element(VirtualDomElements.H2, 'ClaudeTitle', [textNode('Claude Code')]),
    button('newChat', 'New chat', 'ClaudeButton ClaudeButtonSecondary'),
  ])

const renderEmpty = (): TreeNode =>
  div('ClaudeEmpty', [
    element(VirtualDomElements.H3, 'ClaudeEmptyTitle', [
      textNode('Ask Claude Code'),
    ]),
    paragraph(
      'ClaudeEmptyText',
      'Claude runs locally through the claude CLI in this workspace.',
    ),
  ])

const renderEntry = (entry: Readonly<ClaudeEntry>): TreeNode =>
  div(`ClaudeEntry ClaudeEntry${entry.status}`, [
    paragraph('ClaudeUserMessage', entry.prompt),
    element(
      VirtualDomElements.Pre,
      'ClaudeOutput',
      entry.output ? [textNode(entry.output)] : [],
    ),
    span(
      `ClaudeRunStatus ClaudeRunStatus${entry.status}`,
      statusLabels[entry.status],
    ),
    ...(entry.error ? [paragraph('ClaudeErrorMessage', entry.error)] : []),
  ])

const renderTranscript = (state: Readonly<ClaudeViewState>): TreeNode =>
  div(
    'ClaudeTranscript',
    state.entries.length > 0 ? state.entries.map(renderEntry) : [renderEmpty()],
  )

const renderComposer = (state: Readonly<ClaudeViewState>): TreeNode => {
  const busy = isBusy(state)
  const stopLabel = state.stopping ? 'Stopping…' : 'Stop'
  return div('ClaudeComposer', [
    element(VirtualDomElements.TextArea, 'ClaudeInput', [], {
      ariaLabel: 'Prompt for Claude',
      name: 'prompt',
      onInput: 'handleInput',
      placeholder: 'Ask Claude to do something…',
      value: state.prompt,
    }),
    ...(state.error ? [paragraph('ClaudeErrorMessage', state.error)] : []),
    div('ClaudeComposerFooter', [
      busy
        ? button(
            'stop',
            stopLabel,
            'ClaudeButton ClaudeButtonDanger ClaudeStopButton',
          )
        : button('submit', 'Send', 'ClaudeButton ClaudeSubmitButton'),
    ]),
  ])
}

export const render = (
  state: Readonly<ClaudeViewState>,
): ReturnType<typeof flatten> =>
  flatten(
    div('ClaudeRoot', [
      renderHeader(),
      renderTranscript(state),
      renderComposer(state),
    ]),
  )
