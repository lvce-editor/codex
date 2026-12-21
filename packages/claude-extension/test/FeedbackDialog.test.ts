import { expect, test } from '@jest/globals'
import {
  canSendFeedback,
  closedFeedbackDialog,
  getFeedbackIssueUrl,
  maxFeedbackLength,
  type FeedbackDialogState,
} from '../src/parts/FeedbackDialog/FeedbackDialog.ts'
import { findPromptCommand } from '../src/parts/FindPromptCommand/FindPromptCommand.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { renderFeedbackDialog } from '../src/parts/RenderFeedbackDialog/RenderFeedbackDialog.ts'
import { reportProblemUrl } from '../src/parts/SlashCommands/SlashCommands.ts'

const openDialog = (text: string): FeedbackDialogState => ({ ...closedFeedbackDialog, text, visible: true })

const findNode = (dialog: Readonly<FeedbackDialogState>, name: string): Readonly<Record<string, unknown>> | undefined =>
  flatten(renderFeedbackDialog(dialog)).find((node) => node.name === name)

test('Send needs text that is not only whitespace', () => {
  expect(canSendFeedback('')).toBe(false)
  expect(canSendFeedback(' '.repeat(3) + '\n\t ')).toBe(false)
  expect(canSendFeedback(' bug ')).toBe(true)
})

test('Send is disabled for a text longer than the limit of the issue address', () => {
  expect(canSendFeedback('a'.repeat(maxFeedbackLength))).toBe(true)
  expect(canSendFeedback('a'.repeat(maxFeedbackLength + 1))).toBe(false)
})

test('builds the address of a new issue with the trimmed text as its body', () => {
  expect(getFeedbackIssueUrl(reportProblemUrl, '  Hello & goodbye\nline 2  ')).toBe(
    'https://github.com/lvce-editor/codex/issues/new?body=Hello%20%26%20goodbye%0Aline%202',
  )
})

test('the closed dialog renders a hidden overlay without its fields', () => {
  const nodes = flatten(renderFeedbackDialog(closedFeedbackDialog))
  expect(nodes).toHaveLength(1)
  expect(nodes[0]).toMatchObject({ className: 'ClaudeDialogOverlayHidden' })
})

test('the open dialog disables Send until text is entered', () => {
  expect(findNode(openDialog(''), 'sendFeedback')).toMatchObject({ disabled: true })
  const blank = openDialog(' '.repeat(3))
  expect(findNode(blank, 'sendFeedback')).toMatchObject({ disabled: true })
  expect(findNode(openDialog('Something'), 'sendFeedback')?.disabled).toBeUndefined()
})

test('the open dialog has Cancel and close buttons that close it', () => {
  expect(findNode(openDialog(''), 'closeFeedbackDialog')).toBeDefined()
  const nodes = flatten(renderFeedbackDialog(openDialog('')))
  expect(nodes.filter((node) => node.name === 'closeFeedbackDialog')).toHaveLength(1)
  expect(nodes.filter((node) => node.name === 'cancelFeedbackDialog')).toHaveLength(1)
})

test('/feedback and /bug open the feedback action', () => {
  expect(findPromptCommand('/feedback')?.id).toBe('feedback')
  expect(findPromptCommand('/bug')?.id).toBe('bugReport')
  expect(getSlashMenuItems({ ...createInitialState(), prompt: '/bug' }).map((item) => item.id)).toStrictEqual(['bugReport'])
  expect(getSlashMenuItems({ ...createInitialState(), prompt: '/' }).map((item) => item.id)).not.toContain('bugReport')
})
