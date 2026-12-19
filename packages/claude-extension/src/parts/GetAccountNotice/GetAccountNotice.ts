import type { AccountStatus, SignInState } from '../ClaudeTypes/ClaudeTypes.ts'
import type { Notice } from '../Notices/Notices.ts'
import {
  idleSignIn,
  notLoggedInMessage,
  providerDocs,
  retry,
  signIn,
  signInConsole,
  signInFailedMessage,
  signingInMessage,
} from '../Notices/Notices.ts'

const getNotLoggedInNotice = (account: Readonly<AccountStatus>, signInState: Readonly<SignInState>): Notice => {
  // Like the sign-in screen of the Claude Code VS Code extension: a Claude
  // subscription, an Anthropic Console account, or a cloud provider. Retry
  // reads the account again, for a login from a terminal outside the editor.
  const actions = {
    action: signIn,
    link: providerDocs,
    secondaryActions: [signInConsole, retry],
  }
  if (signInState.status === 'failed') {
    return {
      ...actions,
      detail: signInState.error,
      id: 'notLoggedIn',
      kind: 'error',
      message: signInFailedMessage,
      title: 'Sign-in failed',
    }
  }
  return {
    ...actions,
    id: 'notLoggedIn',
    kind: 'warning',
    message: signInState.status === 'waiting' ? signingInMessage : account.error || notLoggedInMessage,
    title: 'Not logged in',
  }
}

export interface AccountNoticeOptions {
  // The claude.disableLoginPrompt setting, for a login that the CLI does not
  // report, such as a cloud provider.
  readonly disableLoginPrompt?: boolean
  // The sign-in that the Sign in button started.
  readonly signIn?: Readonly<SignInState>
}

export const getAccountNotice = (account: Readonly<AccountStatus> | null, options: Readonly<AccountNoticeOptions> = {}): Notice | undefined => {
  const { disableLoginPrompt = false, signIn: signInState = idleSignIn } = options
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
    return getNotLoggedInNotice(account, signInState)
  }
  if (account.subscriptionType === 'free') {
    return {
      id: 'freePlan',
      kind: 'warning',
      message: 'The Claude Free plan does not include Claude Code. Upgrade to Pro or Max, or log in with an Anthropic API key.',
      title: 'Claude Free plan',
    }
  }
  return undefined
}
