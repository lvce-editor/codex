import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import type { Notice } from '../Notices/Notices.ts'
import { retry, notLoggedInMessage } from '../Notices/Notices.ts'

export const getAccountNotice = (
  account: Readonly<AccountStatus> | null,
  // The claude.disableLoginPrompt setting, for a login that the CLI does not
  // report, such as a cloud provider.
  disableLoginPrompt = false,
): Notice | undefined => {
  if (!account) {
    return undefined
  }
  if (!account.installed) {
    return {
      action: retry,
      id: 'notInstalled',
      kind: 'error',
      message: account.error,
      title: 'Claude Code CLI not found',
    }
  }
  if (!account.loggedIn) {
    if (disableLoginPrompt) {
      return undefined
    }
    return {
      action: retry,
      id: 'notLoggedIn',
      kind: 'warning',
      message: account.error || notLoggedInMessage,
      title: 'Not logged in',
    }
  }
  if (account.subscriptionType === 'free') {
    return {
      id: 'freePlan',
      kind: 'warning',
      message:
        'The Claude Free plan does not include Claude Code. Upgrade to Pro or Max, or log in with an Anthropic API key.',
      title: 'Claude Free plan',
    }
  }
  return undefined
}
