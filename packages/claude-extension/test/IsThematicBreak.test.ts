import { expect, test } from '@jest/globals'
import { isHeadingUnderline } from '../src/parts/IsHeadingUnderline/IsHeadingUnderline.ts'
import { isThematicBreak } from '../src/parts/IsThematicBreak/IsThematicBreak.ts'

test('detects thematic breaks made of three or more dashes, asterisks or underscores', () => {
  expect(isThematicBreak('---')).toBe(true)
  expect(isThematicBreak('------')).toBe(true)
  expect(isThematicBreak('***')).toBe(true)
  expect(isThematicBreak('___')).toBe(true)
  expect(isThematicBreak('- - -')).toBe(true)
  expect(isThematicBreak('  * * *  ')).toBe(true)
  expect(isThematicBreak('-- -')).toBe(true)
})

test('rejects lines that are not thematic breaks', () => {
  expect(isThematicBreak('--')).toBe(false)
  expect(isThematicBreak('-')).toBe(false)
  expect(isThematicBreak('    ---')).toBe(false)
  expect(isThematicBreak('-*-')).toBe(false)
  expect(isThematicBreak('a ---')).toBe(false)
  expect(isThematicBreak('| --- | --- |')).toBe(false)
  expect(isThematicBreak('- item')).toBe(false)
  expect(isThematicBreak('')).toBe(false)
})

test('detects a heading underline of three or more dashes with up to three leading spaces', () => {
  expect(isHeadingUnderline('---')).toBe(true)
  expect(isHeadingUnderline('   ---  ')).toBe(true)
  expect(isHeadingUnderline('----')).toBe(true)
  expect(isHeadingUnderline('    ---')).toBe(false)
  expect(isHeadingUnderline('--')).toBe(false)
  expect(isHeadingUnderline('***')).toBe(false)
  expect(isHeadingUnderline('- - -')).toBe(false)
})
