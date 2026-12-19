import { expect, jest, test } from '@jest/globals'
import type { AccountStatus } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { WaitForLoginOptions } from '../src/parts/WaitForLogin/WaitForLogin.ts'
import { waitForLogin } from '../src/parts/WaitForLogin/WaitForLogin.ts'

const account = (loggedIn: boolean): AccountStatus => ({
  authMethod: loggedIn ? 'claude.ai' : 'none',
  error: '',
  installed: true,
  loggedIn,
  subscriptionType: loggedIn ? 'pro' : '',
})

// A clock that moves forward by the delay, so that no test waits.
const createOptions = (overrides: Partial<WaitForLoginOptions> = {}): WaitForLoginOptions & { readonly elapsed: () => number } => {
  let time = 0
  return {
    delay: async (ms: number): Promise<void> => {
      time += ms
    },
    elapsed: () => time,
    getAccount: async () => account(false),
    interval: 3000,
    isCancelled: () => false,
    now: () => time,
    timeout: 30_000,
    ...overrides,
  }
}

test('reads the account until it is logged in', async () => {
  const getAccount = jest.fn<() => Promise<AccountStatus>>()
  getAccount.mockResolvedValueOnce(account(false)).mockRejectedValueOnce(new Error('busy')).mockResolvedValueOnce(account(true))
  const options = createOptions({ getAccount })

  expect(await waitForLogin(options)).toBe('loggedIn')
  expect(getAccount).toHaveBeenCalledTimes(3)
  expect(options.elapsed()).toBe(9000)
})

test('gives up after the timeout', async () => {
  const getAccount = jest.fn(async () => account(false))
  const options = createOptions({ getAccount })

  expect(await waitForLogin(options)).toBe('timeout')
  expect(getAccount).toHaveBeenCalledTimes(10)
})

test('stops when a newer sign-in or the view ends the wait', async () => {
  let cancelled = false
  const getAccount = jest.fn(async () => {
    cancelled = true
    return account(true)
  })
  expect(await waitForLogin(createOptions({ getAccount, isCancelled: () => cancelled }))).toBe('cancelled')

  const neverRead = jest.fn(async () => account(true))
  expect(await waitForLogin(createOptions({ getAccount: neverRead, isCancelled: () => true }))).toBe('cancelled')
  expect(neverRead).not.toHaveBeenCalled()
})
