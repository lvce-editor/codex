import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getLogoutError } from '../src/parts/GetLogoutError/GetLogoutError.ts'

void test('reports no error when the logout succeeds', () => {
  assert.equal(getLogoutError(0, null, 'some warning\n'), '')
})

void test('reports the stderr of a failed logout', () => {
  assert.equal(getLogoutError(1, null, '  Failed to remove credentials\n'), 'Failed to remove credentials')
})

void test('reports the exit code when the failed logout wrote nothing', () => {
  assert.equal(getLogoutError(2, null, ' \n'), '"claude auth logout" exited with code 2.')
})

void test('reports a logout that was stopped by a signal', () => {
  assert.equal(getLogoutError(null, 'SIGTERM', ''), '"claude auth logout" was stopped by SIGTERM.')
  assert.equal(getLogoutError(null, null, ''), '"claude auth logout" was stopped.')
})
