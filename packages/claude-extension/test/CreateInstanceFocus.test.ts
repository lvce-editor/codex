import { expect, test } from '@jest/globals'
import { getFocusSelector, inputSelector, newChatFocusContextKey } from '../src/parts/CreateInstance/CreateInstance.ts'

const noReturnSelector = ''

const context = (newChatFocus: boolean, extra: Readonly<Record<string, boolean>> = {}): Readonly<Record<string, boolean>> => ({
  'claude.chatFocus': true,
  [newChatFocusContextKey]: newChatFocus,
  ...extra,
})

test('getFocusSelector focuses the prompt when a new chat flips the toggle on', () => {
  expect(getFocusSelector(context(false), context(true), noReturnSelector)).toBe(inputSelector)
})

test('getFocusSelector focuses the prompt when a new chat flips the toggle off', () => {
  expect(getFocusSelector(context(true), context(false), noReturnSelector)).toBe(inputSelector)
})

test('getFocusSelector focuses the prompt when the toggle changes but nothing else does', () => {
  // An already empty session produces the same state, so only the toggle changes.
  const before = context(false, { 'claude.addMenuFocus': false })
  const after = context(true, { 'claude.addMenuFocus': false })
  expect(getFocusSelector(before, after, noReturnSelector)).toBe(inputSelector)
})

test('getFocusSelector does not focus the prompt on the first context report', () => {
  expect(getFocusSelector({}, context(false), noReturnSelector)).toBe('')
})

test('getFocusSelector focuses the open selector on the first context report, when the view opens', () => {
  expect(getFocusSelector({}, context(false), noReturnSelector, '', '', inputSelector)).toBe(inputSelector)
})

test('getFocusSelector does not focus the open selector after the first context report', () => {
  expect(getFocusSelector(context(false), context(false, { 'claude.running': true }), noReturnSelector, '', '', inputSelector)).toBe('')
})

test('getFocusSelector keeps the menu focus when the toggle is unchanged', () => {
  const before = context(false, { 'claude.addMenuFocus': false })
  const after = context(false, { 'claude.addMenuFocus': true })
  expect(getFocusSelector(before, after, noReturnSelector)).toBe('.ClaudeAddMenu')
})

test('getFocusSelector gives the new chat focus precedence over a menu closing', () => {
  const before = context(false, { 'claude.permissionMenuFocus': true })
  const after = context(true, { 'claude.permissionMenuFocus': false })
  expect(getFocusSelector(before, after, noReturnSelector)).toBe(inputSelector)
})

test('getFocusSelector returns focus to the message actions button when its menu closes', () => {
  const before = context(false, { 'claude.messageMenuFocus': true })
  const after = context(false, { 'claude.messageMenuFocus': false })
  expect(getFocusSelector(before, after, '[name="messageActions:entry-1"]')).toBe('[name="messageActions:entry-1"]')
})

test('getFocusSelector focuses the Account & Usage panel and returns focus to the prompt when it closes', () => {
  const closed = context(false, { 'claude.usagePanelFocus': false })
  const open = context(false, { 'claude.usagePanelFocus': true })
  expect(getFocusSelector(closed, open, noReturnSelector)).toBe('.ClaudeUsagePanel')
  expect(getFocusSelector(open, closed, noReturnSelector)).toBe(inputSelector)
})
