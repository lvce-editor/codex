import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { AccountStatus, UsageLimit, UsageReport, UsageTip } from '../ClaudeTypes/ClaudeTypes.ts'
import type { UsagePanelState } from '../UsagePanel/UsagePanel.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getAccountLabel } from '../GetAccountLabel/GetAccountLabel.ts'
import { getSignInLabel } from '../GetSignInLabel/GetSignInLabel.ts'
import { getUsageLimitLabel } from '../GetUsageLimitLabel/GetUsageLimitLabel.ts'
import { getUsagePeriod } from '../GetUsagePeriod/GetUsagePeriod.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { usagePanelTitle, usagePeriodOptions } from '../UsagePanel/UsagePanel.ts'

export const manageUsageLabel = 'Manage usage on claude.ai'

export const contributingTitle = "What's contributing to your limits usage?"

const separator = ' · '

const renderRow = (label: string, value: string): TreeNode =>
  div('ClaudeUsageRow', [span('ClaudeUsageRowLabel', label), span('ClaudeUsageRowValue', value)])

const renderSectionTitle = (title: string): TreeNode => element(VirtualDomElements.H3, 'ClaudeUsageSectionTitle', [textNode(title)])

export const getAccountRows = (account: Readonly<AccountStatus> | null): readonly (readonly [string, string])[] => {
  if (!account) {
    return [['Sign-in', 'Loading…']]
  }
  if (account.error && !account.loggedIn) {
    return [['Sign-in', account.error]]
  }
  const plan = account.authMethod === 'claude.ai' ? getAccountLabel(account) : ''
  const rows: (readonly [string, string])[] = [
    ['Sign-in', getSignInLabel(account)],
    ['Email', account.email || ''],
    ['Organization', account.organization || ''],
    ['Plan', plan],
  ]
  return rows.filter(([, value]) => value)
}

export const renderAccountSection = (account: Readonly<AccountStatus> | null): TreeNode =>
  div('ClaudeUsageSection', [renderSectionTitle('Account'), ...getAccountRows(account).map(([label, value]) => renderRow(label, value))])

const clampPercent = (percent: number): number => Math.max(0, Math.min(100, percent))

export const renderUsageBar = (label: string, percent: number): TreeNode => {
  const fill = div('ClaudeUsageBarFill', [], { width: `${clampPercent(percent)}%` })
  const rounded = Math.round(percent)
  return div('ClaudeUsageBar', [fill], {
    ariaLabel: `${label}: ${rounded}% used`,
    ariaValueMax: 100,
    ariaValueMin: 0,
    ariaValueNow: rounded,
    role: 'progressbar',
  })
}

export const renderUsageLimit = (limit: Readonly<UsageLimit>): TreeNode => {
  const label = getUsageLimitLabel(limit.name)
  const percent = `${Math.round(limit.percent)}%`
  const resets = limit.resetsAt ? [span('ClaudeUsageLimitReset', `Resets ${limit.resetsAt}`)] : []
  const header = div('ClaudeUsageLimitHeader', [span('ClaudeUsageLimitLabel', label), span('ClaudeUsageLimitPercent', percent)])
  return div('ClaudeUsageLimit', [header, renderUsageBar(label, limit.percent), ...resets])
}

const renderUsageError = (error: string): TreeNode => div('ClaudeUsageError', [textNode(error)], { role: 'alert' })

const renderUsageContent = (panel: Readonly<UsagePanelState>): TreeNode[] => {
  const { report } = panel
  if (!report) {
    return [panel.error ? renderUsageError(panel.error) : paragraph('ClaudeUsageLoading', 'Loading usage…')]
  }
  if (report.error) {
    return [renderUsageError(report.error)]
  }
  if (report.limits.length === 0) {
    // An output that this version cannot read, for example of a newer CLI.
    return [element(VirtualDomElements.Pre, 'ClaudeUsageText', [textNode(report.text)])]
  }
  return report.limits.map(renderUsageLimit)
}

export const renderUsageSection = (panel: Readonly<UsagePanelState>): TreeNode =>
  div('ClaudeUsageSection', [
    renderSectionTitle('Usage'),
    ...renderUsageContent(panel),
    ...(panel.report && panel.loading ? [paragraph('ClaudeUsageLoading', 'Updating…')] : []),
    button('openUsagePage', manageUsageLabel, 'ClaudeUsageLink'),
  ])

export const renderUsageTip = (tip: Readonly<UsageTip>): TreeNode => {
  const title = element(VirtualDomElements.Strong, 'ClaudeUsageTipTitle', [textNode(tip.title)])
  const detail = tip.detail ? [span('ClaudeUsageTipDetail', `${separator}${tip.detail}`)] : []
  const text = element(VirtualDomElements.Span, 'ClaudeUsageTipText', [title, ...detail])
  return div('ClaudeUsageTip', [text, span('ClaudeUsageTipPercent', `${Math.round(tip.percent)}%`)])
}

export const renderPeriodToggle = (panel: Readonly<UsagePanelState>): TreeNode =>
  div(
    'ClaudeUsagePeriodToggle',
    usagePeriodOptions.map((option) => {
      const selected = option.id === panel.period
      return element(
        VirtualDomElements.Button,
        selected ? 'ClaudeUsagePeriodButton ClaudeUsagePeriodButtonSelected' : 'ClaudeUsagePeriodButton',
        [textNode(option.label)],
        {
          ariaPressed: selected,
          name: `usagePeriod:${option.id}`,
          onClick: 'handleClick',
        },
      )
    }),
    { ariaLabel: 'Period', role: 'group' },
  )

export const renderContributingSection = (panel: Readonly<UsagePanelState>, report: Readonly<UsageReport>): TreeNode[] => {
  if (report.error || report.periods.length === 0) {
    return []
  }
  const period = getUsagePeriod(report, panel.period)
  const periodSummary = period ? [period.label, period.detail].filter(Boolean).join(separator) : ''
  return [
    div('ClaudeUsageSection', [
      renderSectionTitle(contributingTitle),
      renderPeriodToggle(panel),
      ...(report.note ? [paragraph('ClaudeUsageNote', report.note)] : []),
      ...(periodSummary ? [paragraph('ClaudeUsageNote', periodSummary)] : []),
      ...(period ? period.tips.map(renderUsageTip) : []),
      ...(period ? period.extra.map((line) => paragraph('ClaudeUsageExtra', line)) : []),
    ]),
  ]
}

export const renderUsagePanelHeader = (): TreeNode => {
  const title = element(VirtualDomElements.H2, 'ClaudeUsagePanelTitle', [textNode(usagePanelTitle)])
  return div('ClaudeUsagePanelHeader', [title, iconButton('closeUsagePanel', 'Close', 'ClaudeUsagePanelClose')])
}

export const renderUsagePanelBody = (panel: Readonly<UsagePanelState>, account: Readonly<AccountStatus> | null): TreeNode => {
  const contributing = panel.report ? renderContributingSection(panel, panel.report) : []
  return div('ClaudeUsagePanelBody', [renderAccountSection(account), renderUsageSection(panel), ...contributing])
}

/**
The Account & Usage panel of the /usage command, over the chat like the panel
of the Claude Code VS Code extension.

The overlay element always exists, hidden while the panel is closed. Opening
the panel then adds nodes inside it: the renderer adds nodes that are appended
directly to the root of the view to the parent of the root instead.
*/
export const renderUsagePanel = (panel: Readonly<UsagePanelState>, account: Readonly<AccountStatus> | null): TreeNode => {
  if (!panel.visible) {
    return div('ClaudeUsageOverlay ClaudeUsageOverlayHidden', [])
  }
  const panelNode = div('ClaudeUsagePanel', [renderUsagePanelHeader(), renderUsagePanelBody(panel, account)], {
    ariaLabel: usagePanelTitle,
    ariaModal: true,
    role: 'dialog',
    tabIndex: 0,
  })
  return div('ClaudeUsageOverlay', [panelNode])
}
