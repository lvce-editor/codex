import { expect, test } from '@jest/globals'
import { isFileReferenceCode } from '../src/parts/IsFileReferenceCode/IsFileReferenceCode.ts'

test('a path with a folder and an extension is a file reference', () => {
  expect(isFileReferenceCode('src/a.ts')).toBe(true)
  expect(isFileReferenceCode('src/a.ts:12:5')).toBe(true)
  expect(isFileReferenceCode('/home/a/src/a.ts')).toBe(true)
  expect(isFileReferenceCode('C:\\a\\b.ts')).toBe(true)
})

test('a path with a folder and a line but no extension is a file reference', () => {
  expect(isFileReferenceCode('src/Makefile:3')).toBe(true)
})

test('a path with a folder and no extension or line is not a file reference', () => {
  expect(isFileReferenceCode('and/or')).toBe(false)
  expect(isFileReferenceCode('src/parts')).toBe(false)
})

test('a file name with a known extension is a file reference', () => {
  expect(isFileReferenceCode('math.js')).toBe(true)
  expect(isFileReferenceCode('math.js#L3')).toBe(true)
  expect(isFileReferenceCode('math.js:3')).toBe(true)
  expect(isFileReferenceCode('package.json')).toBe(true)
  expect(isFileReferenceCode('README.MD')).toBe(true)
})

test('code that looks like a member access is not a file reference', () => {
  expect(isFileReferenceCode('console.log')).toBe(false)
  expect(isFileReferenceCode('process.env')).toBe(false)
  expect(isFileReferenceCode('1.2.3')).toBe(false)
})

test('code with calls, spaces or links is not a file reference', () => {
  expect(isFileReferenceCode('add(1, 2)')).toBe(false)
  expect(isFileReferenceCode('a.js()')).toBe(false)
  expect(isFileReferenceCode('npm run a.js')).toBe(false)
  expect(isFileReferenceCode('https://example.com/a.js')).toBe(false)
  expect(isFileReferenceCode('[a](a.js)')).toBe(false)
})

test('a file name without an extension is not a file reference', () => {
  expect(isFileReferenceCode('Makefile')).toBe(false)
  expect(isFileReferenceCode('npm')).toBe(false)
  expect(isFileReferenceCode('.gitignore')).toBe(false)
})
