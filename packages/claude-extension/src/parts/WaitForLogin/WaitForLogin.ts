import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'

export type WaitForLoginResult = 'cancelled' | 'loggedIn' | 'timeout'

export interface WaitForLoginOptions {
  readonly delay: (ms: number) => Promise<void>
  readonly getAccount: () => Promise<AccountStatus>
  // Milliseconds between two reads of the account.
  readonly interval: number
  // Whether a newer sign-in, a Retry or closing the view ended the wait.
  readonly isCancelled: () => boolean
  readonly now: () => number
  // Milliseconds until the wait gives up.
  readonly timeout: number
}

/**
Reads the account until it is logged in, for a `claude auth login` that runs
in an integrated terminal, which does not report when it exits. A failed read,
for example while the CLI writes its credentials, is read again.
*/
export const waitForLogin = async (options: Readonly<WaitForLoginOptions>): Promise<WaitForLoginResult> => {
  const { delay, getAccount, interval, isCancelled, now, timeout } = options
  const end = now() + timeout
  while (now() < end) {
    await delay(interval)
    if (isCancelled()) {
      return 'cancelled'
    }
    try {
      const account = await getAccount()
      if (isCancelled()) {
        return 'cancelled'
      }
      if (account.loggedIn) {
        return 'loggedIn'
      }
    } catch {
      // Read it again after the next interval.
    }
  }
  return 'timeout'
}
