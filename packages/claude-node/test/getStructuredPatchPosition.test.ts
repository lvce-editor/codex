import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getStructuredPatchPosition } from '../src/parts/GetStructuredPatchPosition/GetStructuredPatchPosition.ts'

const toolUseResult = (...hunks: readonly unknown[]): unknown => ({ structuredPatch: hunks })

void test('the first changed line is after the context lines of the hunk', () => {
  const result = toolUseResult({ lines: [' export const add = 1', '+export const multiply = 2'], newLines: 2, newStart: 1, oldLines: 1, oldStart: 1 })

  assert.deepEqual(getStructuredPatchPosition(result), { contextText: 'export const add = 1', lineNumber: 2 })
})

void test('an edit at the first line has no context line', () => {
  const result = toolUseResult({ lines: ['-const a = 1', '+const a = 2', ' const b = 3'], newLines: 2, newStart: 1, oldLines: 2, oldStart: 1 })

  assert.deepEqual(getStructuredPatchPosition(result), { lineNumber: 1 })
})

void test('the context line is the one directly above the change', () => {
  const result = toolUseResult({ lines: [' a', ' b', ' c', '-d', '+e'], newLines: 3, newStart: 10, oldLines: 4, oldStart: 10 })

  assert.deepEqual(getStructuredPatchPosition(result), { contextText: 'c', lineNumber: 13 })
})

void test('an edit with several hunks has no position', () => {
  const hunk = { lines: ['-a', '+b'], newLines: 1, newStart: 1, oldLines: 1, oldStart: 1 }

  assert.equal(getStructuredPatchPosition(toolUseResult(hunk, hunk)), undefined)
})

void test('a result without a patch has no position', () => {
  assert.equal(getStructuredPatchPosition(undefined), undefined)
  assert.equal(getStructuredPatchPosition('The file has been updated.'), undefined)
  assert.equal(getStructuredPatchPosition({ filePath: '/a.ts' }), undefined)
  assert.equal(getStructuredPatchPosition({ structuredPatch: [] }), undefined)
})

void test('a hunk without changed lines has no position', () => {
  assert.equal(getStructuredPatchPosition(toolUseResult({ lines: [' a'], newLines: 1, newStart: 1, oldLines: 1, oldStart: 1 })), undefined)
})

void test('a hunk that starts before the first line has no position', () => {
  assert.equal(getStructuredPatchPosition(toolUseResult({ lines: ['+a'], newLines: 1, newStart: 0, oldLines: 0, oldStart: 0 })), undefined)
})
