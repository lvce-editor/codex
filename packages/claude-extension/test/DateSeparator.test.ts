import { expect, test } from '@jest/globals'
import { formatDateLabel } from '../src/parts/FormatDateLabel/FormatDateLabel.ts'
import { getDateSeparatorLabels } from '../src/parts/GetDateSeparatorLabels/GetDateSeparatorLabels.ts'

// Local times, so the tests pass in every time zone.
const dec10Afternoon = new Date(2026, 11, 10, 16, 28).getTime()
const dec10Evening = new Date(2026, 11, 10, 23, 59).getTime()
const dec11Morning = new Date(2026, 11, 11, 0, 1).getTime()

test('formats the date like the Claude Code VS Code extension', () => {
  expect(formatDateLabel(dec10Afternoon, 'en-US')).toBe('Thu, Dec 10')
})

test('shows the date above the first entry only', () => {
  expect(
    getDateSeparatorLabels(
      [{ createdAt: dec10Afternoon }, { createdAt: dec10Evening }],
      'en-US',
    ),
  ).toEqual(['Thu, Dec 10', ''])
})

test('shows the date again when a new local day starts', () => {
  expect(
    getDateSeparatorLabels(
      [
        { createdAt: dec10Afternoon },
        { createdAt: dec10Evening },
        { createdAt: dec11Morning },
      ],
      'en-US',
    ),
  ).toEqual(['Thu, Dec 10', '', 'Fri, Dec 11'])
})

test('shows no dates without entries', () => {
  expect(getDateSeparatorLabels([], 'en-US')).toEqual([])
})

test('skips entries saved without a time', () => {
  expect(
    getDateSeparatorLabels(
      [{}, { createdAt: 0 }, { createdAt: dec10Afternoon }, {}],
      'en-US',
    ),
  ).toEqual(['', '', 'Thu, Dec 10', ''])
})
