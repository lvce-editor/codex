import { expect, test } from '@jest/globals'
import { isLongPrompt, maximumPromptCharacters } from '../src/parts/IsLongPrompt/IsLongPrompt.ts'

test('does not clamp an empty prompt', () => {
  expect(isLongPrompt('')).toBe(false)
})

test('does not clamp a one-line prompt', () => {
  expect(isLongPrompt('Fix the bug in main.ts')).toBe(false)
})

test('does not clamp a prompt of three lines', () => {
  expect(isLongPrompt('First\nSecond\nThird')).toBe(false)
})

test('clamps a prompt of more than three lines', () => {
  expect(isLongPrompt('1\n2\n3\n4')).toBe(true)
})

test('clamps a ten-line prompt', () => {
  expect(isLongPrompt(Array.from({ length: 10 }, (_, index) => `line ${index}`).join('\n'))).toBe(true)
})

test('clamps a prompt with more characters than fit on three lines', () => {
  expect(isLongPrompt('x'.repeat(maximumPromptCharacters))).toBe(false)
  expect(isLongPrompt('x'.repeat(maximumPromptCharacters + 1))).toBe(true)
})

test('clamps a single long line without spaces', () => {
  expect(isLongPrompt('0123456789'.repeat(200))).toBe(true)
})
