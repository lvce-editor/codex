import { expect, test } from '@jest/globals'
import { TimeoutError, withTimeout } from '../src/parts/WithTimeout/WithTimeout.ts'

test('withTimeout resolves with the value of a promise that settles in time', async () => {
  await expect(withTimeout(Promise.resolve('snapshot'), 1000, 'Claude did not respond.')).resolves.toBe('snapshot')
})

test('withTimeout rejects with the error of a promise that rejects in time', async () => {
  const failing = Promise.reject(new Error('Unknown Claude run'))
  await expect(withTimeout(failing, 1000, 'Claude did not respond.')).rejects.toThrow('Unknown Claude run')
})

test('withTimeout rejects with a TimeoutError when the promise never settles', async () => {
  // Like a call on a lost connection to the node process.
  const never = new Promise<string>(() => {})
  const result = withTimeout(never, 10, 'Claude did not respond.')
  await expect(result).rejects.toThrow(TimeoutError)
  await expect(result).rejects.toThrow('Claude did not respond.')
})
