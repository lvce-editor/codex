import { expect, test } from '@jest/globals'
import { getModelCommandArgument } from '../src/parts/GetModelCommandArgument/GetModelCommandArgument.ts'

test('returns the model of a /model command with a known model', () => {
  expect(getModelCommandArgument('/model haiku')).toBe('haiku')
  expect(getModelCommandArgument('/model  sonnet ')).toBe('sonnet')
})

test('returns an empty string for a bare /model command', () => {
  expect(getModelCommandArgument('/model')).toBe('')
  expect(getModelCommandArgument('/model ')).toBe('')
})

test('returns an empty string for an unknown model argument', () => {
  expect(getModelCommandArgument('/model zzz')).toBe('')
})

test('returns an empty string for more than one argument', () => {
  expect(getModelCommandArgument('/model haiku extra')).toBe('')
})

test('returns an empty string for other commands and prompts', () => {
  expect(getModelCommandArgument('/zzz haiku')).toBe('')
  expect(getModelCommandArgument('hello /model haiku')).toBe('')
  expect(getModelCommandArgument('/effort haiku')).toBe('')
})
