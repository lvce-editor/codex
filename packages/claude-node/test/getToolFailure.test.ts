import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getToolFailure } from '../src/parts/GetToolFailure/GetToolFailure.ts'

const denied = (toolName: string): string => `Claude requested permissions to use ${toolName}, but you haven't granted it yet.`

void test('a successful result has no failure', () => {
  assert.equal(getToolFailure('Bash', 'Exit code 2', false), undefined)
  assert.equal(getToolFailure('Read', 'file contents', false), undefined)
})

void test('a failed result without a known reason has no failure', () => {
  assert.equal(getToolFailure('Read', 'File does not exist.', true), undefined)
})

void test('a permission denial of the tool is denied', () => {
  assert.deepEqual(getToolFailure('Bash', denied('Bash'), true), { kind: 'denied' })
  assert.deepEqual(getToolFailure('Edit', `${denied('Edit')}\n`, true), { kind: 'denied' })
})

void test('a denial message for another tool is not a denial of this tool', () => {
  assert.equal(getToolFailure('Bash', denied('Edit'), true), undefined)
  assert.equal(getToolFailure('Bash', `${denied('Bash')} Please retry.`, true), undefined)
})

void test('a failed Bash result with a non-zero exit code reports it', () => {
  assert.deepEqual(getToolFailure('Bash', 'Exit code 2\nno such file', true), { exitCode: 2, kind: 'exitCode' })
  assert.deepEqual(getToolFailure('Bash', '  Exit code 127\n', true), { exitCode: 127, kind: 'exitCode' })
})

void test('a Bash exit code of zero or a missing one is not a failure reason', () => {
  assert.equal(getToolFailure('Bash', 'Exit code 0', true), undefined)
  assert.equal(getToolFailure('Bash', 'command output', true), undefined)
})

void test('an exit code text of another tool is not a Bash exit code', () => {
  assert.equal(getToolFailure('Read', 'Exit code 2', true), undefined)
})
