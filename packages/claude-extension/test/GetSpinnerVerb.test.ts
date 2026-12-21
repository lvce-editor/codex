import { expect, test } from '@jest/globals'
import { defaultSpinnerVerbs, getSpinnerVerb } from '../src/parts/GetSpinnerVerb/GetSpinnerVerb.ts'

test('starts a turn with the first verb of the list', () => {
  expect(getSpinnerVerb(['Testing', 'Checking'], 10_000, 10_000)).toBe('Testing')
  expect(getSpinnerVerb(['Testing', 'Checking'], 10_000, 13_999)).toBe('Testing')
})

test('keeps the same verb within a time window', () => {
  expect(getSpinnerVerb(['Testing', 'Checking', 'Running'], 10_000, 10_500)).toBe('Testing')
  expect(getSpinnerVerb(['Testing', 'Checking', 'Running'], 10_000, 13_900)).toBe('Testing')
})

test('rotates to the next verb in each window and wraps around the list', () => {
  const verbs = ['Testing', 'Checking', 'Running']
  expect(getSpinnerVerb(verbs, 10_000, 14_000)).toBe('Checking')
  expect(getSpinnerVerb(verbs, 10_000, 18_000)).toBe('Running')
  expect(getSpinnerVerb(verbs, 10_000, 22_000)).toBe('Testing')
})

test('shows a single verb for the whole turn', () => {
  expect(getSpinnerVerb(['Testing'], 10_000, 10_000)).toBe('Testing')
  expect(getSpinnerVerb(['Testing'], 10_000, 99_000)).toBe('Testing')
})

test('uses the default verbs when the list is empty', () => {
  expect(getSpinnerVerb([], 10_000, 10_000)).toBe(defaultSpinnerVerbs[0])
  expect(getSpinnerVerb([], 10_000, 14_000)).toBe(defaultSpinnerVerbs[1])
  expect(defaultSpinnerVerbs).toContain(getSpinnerVerb([], 10_000, 99_000))
})

test('shows the first verb when the start time is unknown', () => {
  expect(getSpinnerVerb(['Testing', 'Checking'], undefined, 99_000)).toBe('Testing')
  expect(getSpinnerVerb([], NaN, 99_000)).toBe(defaultSpinnerVerbs[0])
})

test('does not rotate backwards when the start time is in the future', () => {
  expect(getSpinnerVerb(['Testing', 'Checking'], 10_000, 9000)).toBe('Testing')
})
