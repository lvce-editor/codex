import { expect, test } from '@jest/globals'
import { getFastModeNotice } from '../src/parts/GetFastModeNotice/GetFastModeNotice.ts'

test('tells in short that the model has no fast mode', () => {
  expect(getFastModeNotice('off', 'claude-haiku-5-5')).toBe('Fast mode is not available for Haiku 5.5. Claude answers at standard speed.')
  expect(getFastModeNotice('off', '')).toBe('Fast mode is not available for this model. Claude answers at standard speed.')
})

test('has no notice while fast mode is on, cooling down or unknown', () => {
  expect(getFastModeNotice('on', 'claude-opus-5-5')).toBe('')
  expect(getFastModeNotice('cooldown', 'claude-opus-5-5')).toBe('')
  expect(getFastModeNotice('', 'claude-haiku-5-5')).toBe('')
})
