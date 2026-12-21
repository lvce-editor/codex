import type { ResolvedModels } from '../ClaudeModels/ClaudeModels.ts'
import type { AccountStatus, McpServerStatus, StatusReport } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StatusPanelState } from '../StatusPanel/StatusPanel.ts'
import { findClaudeModel } from '../ClaudeModels/ClaudeModels.ts'
import { getAccountLabel } from '../GetAccountLabel/GetAccountLabel.ts'
import { getPermissionLabel } from '../GetPermissionLabel/GetPermissionLabel.ts'

export type StatusRow = readonly [label: string, value: string]

export interface StatusSection {
  readonly rows: readonly StatusRow[]
  readonly title: string
}

export interface StatusInput {
  readonly account: Readonly<AccountStatus> | null
  readonly cwd: string
  readonly panel: Readonly<StatusPanelState>
  readonly resolvedModels: ResolvedModels
  readonly selectedModel: string
  readonly selectedPermissionMode: string
  readonly sessionId: string
}

export const loadingValue = 'Loading…'

// The id of the default model in the models of the CLI.
const defaultModelValue = 'default'

const separator = ' · '

/**
How Claude Code is signed in, like "Claude Max account" or "API key".
*/
export const getLoginMethod = (account: Readonly<AccountStatus> | null): string => {
  if (!account) {
    return loadingValue
  }
  if (!account.loggedIn) {
    return account.error || 'Not signed in'
  }
  const label = getAccountLabel(account)
  if (account.authMethod === 'claude.ai') {
    return label === 'Claude account' ? label : `${label} account`
  }
  return label
}

/**
The model of new prompts, such as `claude-opus-5-5`: the model that the CLI
last answered with for the model choice, or the model that the CLI reports
for it.
*/
export const getStatusModel = (selectedModel: string, resolvedModels: ResolvedModels, report: Readonly<StatusReport> | null): string => {
  const choice = findClaudeModel(selectedModel) ? selectedModel : ''
  const resolved = resolvedModels[choice]
  if (resolved) {
    return resolved
  }
  const reported = report?.models.find((model) => model.value === (choice || defaultModelValue))
  if (reported) {
    return reported.resolvedModel
  }
  return findClaudeModel(choice)?.label ?? 'Default'
}

/**
A summary of the MCP servers by status, such as "2 connected · 1 failed".
*/
export const getMcpServersSummary = (servers: readonly McpServerStatus[]): string => {
  if (servers.length === 0) {
    return 'None'
  }
  const counts = new Map<string, number>()
  for (const server of servers) {
    counts.set(server.status, (counts.get(server.status) || 0) + 1)
  }
  return Array.from(counts, ([status, count]: readonly [string, number]) => `${count} ${status}`).join(separator)
}

const withValues = (rows: readonly StatusRow[]): readonly StatusRow[] => rows.filter(([, value]) => value)

/**
The rows of the Status panel. The rows that need the report of the CLI show
that it is loading until it arrives, and are left out when it failed.
*/
export const getStatusSections = (input: Readonly<StatusInput>): readonly StatusSection[] => {
  const { account, panel } = input
  const { report } = panel
  const failed = !report && !panel.loading
  const reportValue = (getValue: (report: Readonly<StatusReport>) => string): string => {
    if (report) {
      return getValue(report)
    }
    return failed ? '' : loadingValue
  }
  const loggedIn = Boolean(account?.loggedIn)
  return [
    {
      rows: withValues([
        ['Version', reportValue((current) => current.version || 'Unknown')],
        ['Session ID', input.sessionId || 'New session'],
        ['Working folder', input.cwd],
        ['Login method', getLoginMethod(account)],
        ['Organization', loggedIn ? account?.organization || '' : ''],
        ['Email', loggedIn ? account?.email || '' : ''],
      ]),
      title: 'Session',
    },
    {
      rows: withValues([
        ['Model', getStatusModel(input.selectedModel, input.resolvedModels, report)],
        ['Permission mode', getPermissionLabel(input.selectedPermissionMode)],
        ['MCP servers', reportValue((current) => getMcpServersSummary(current.mcpServers))],
      ]),
      title: 'Environment',
    },
  ]
}
