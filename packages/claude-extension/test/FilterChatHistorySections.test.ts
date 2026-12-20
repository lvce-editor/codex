import { expect, test } from '@jest/globals'
import type { ChatHistoryItem, ChatHistorySection } from '../src/parts/ChatHistory/ChatHistory.ts'
import { filterChatHistorySections } from '../src/parts/FilterChatHistorySections/FilterChatHistorySections.ts'
import { getHistoryItemIds } from '../src/parts/GetHistoryItemIds/GetHistoryItemIds.ts'

const item = (id: string, title: string): ChatHistoryItem => ({ bookmarked: false, current: false, id, running: false, time: '', title })

const sections: readonly ChatHistorySection[] = [
  { items: [item('saved', 'Fix flaky login')], title: 'Bookmarks' },
  { items: [item('recent-1', 'README outline'), item('recent-2', 'Sum an array')], title: 'Recent' },
]

test('keeps every section for an empty or blank filter', () => {
  expect(filterChatHistorySections(sections, '')).toEqual(sections)
  expect(filterChatHistorySections(sections, ' '.repeat(3))).toEqual(sections)
})

test('keeps the items whose titles contain the filter, ignoring case and spaces around it', () => {
  expect(filterChatHistorySections(sections, ' FLAKY ')).toEqual([{ items: [item('saved', 'Fix flaky login')], title: 'Bookmarks' }])
  expect(filterChatHistorySections(sections, 'an')).toEqual([{ items: [item('recent-2', 'Sum an array')], title: 'Recent' }])
})

test('drops sections without a matching item', () => {
  expect(filterChatHistorySections(sections, 'outline').map((section) => section.title)).toEqual(['Recent'])
  expect(filterChatHistorySections(sections, 'zzz')).toEqual([])
})

test('lists the ids of the shown items in section order', () => {
  expect(getHistoryItemIds(sections)).toEqual(['saved', 'recent-1', 'recent-2'])
  expect(getHistoryItemIds(filterChatHistorySections(sections, 'sum'))).toEqual(['recent-2'])
})
