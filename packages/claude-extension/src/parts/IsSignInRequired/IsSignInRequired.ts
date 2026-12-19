import type { ClaudeSettings } from '../ClaudeSettings/ClaudeSettings.ts'
import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'

/**
Whether a prompt needs a sign-in before it is sent, because the view asks to
log in. With claude.disableLoginPrompt, for example for a cloud provider, or
with claude.environmentVariables, which can hold an API key that
`claude auth status` does not see, the CLI decides instead.
*/
export const isSignInRequired = (account: Readonly<AccountStatus> | null, settings: Readonly<ClaudeSettings>): boolean => {
  if (!account || !account.installed || account.loggedIn) {
    return false
  }
  return !settings.disableLoginPrompt && Object.keys(settings.environmentVariables).length === 0
}
