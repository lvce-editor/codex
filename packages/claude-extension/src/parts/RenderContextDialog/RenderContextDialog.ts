import type { ContextUsage } from '../ClaudeTypes/ClaudeTypes.ts'
import type { ContextDialogState } from '../ContextDialog/ContextDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import {
  contextCompactLabel,
  contextCompactName,
  contextDialogCloseName,
  contextDialogTitle,
  contextEmptyText,
  contextEmptyTitle,
  contextLoadErrorPrefix,
  contextLoadingText,
  contextRetryLabel,
  contextRetryName,
} from '../ContextDialog/ContextDialog.ts'
import { div } from '../Div/Div.ts'
import { formatContextTotal } from '../FormatContextTokens/FormatContextTokens.ts'
import { getContextUsageRows, type ContextUsageRow } from '../GetContextUsageRows/GetContextUsageRows.ts'
import { getModelDisplayName } from '../GetModelDisplayName/GetModelDisplayName.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderClosedDialog, renderDialog, type DialogOptions } from '../RenderDialog/RenderDialog.ts'
import { span } from '../Span/Span.ts'

const renderBarSegment = (row: Readonly<ContextUsageRow>): TreeNode =>
  div(`ClaudeContextBarSegment ${row.colorClassName}`, [], { title: `${row.name}: ${row.tokens}`, width: `${row.share}%` })

const renderBar = (usage: Readonly<ContextUsage>, rows: readonly ContextUsageRow[]): TreeNode => {
  const percent = Math.round(usage.percentage)
  return div('ClaudeContextBar', rows.map(renderBarSegment), {
    ariaLabel: `Context window: ${percent}% used`,
    ariaValueMax: 100,
    ariaValueMin: 0,
    ariaValueNow: percent,
    role: 'progressbar',
  })
}

const renderRow = (row: Readonly<ContextUsageRow>): TreeNode =>
  div(
    'ClaudeContextRow',
    [
      div('ClaudeContextCategory', [div(`ClaudeContextSwatch ${row.colorClassName}`, []), span('ClaudeContextCategoryName', row.name)], {
        role: 'cell',
      }),
      div('ClaudeContextTokens', [span('ClaudeContextTokensText', row.tokens)], { role: 'cell' }),
      div('ClaudeContextPercent', [span('ClaudeContextPercentText', row.percent)], { role: 'cell' }),
    ],
    { role: 'row' },
  )

const renderTable = (rows: readonly ContextUsageRow[]): TreeNode => {
  const header = div(
    'ClaudeContextRow ClaudeContextHeaderRow',
    [
      div('ClaudeContextCategory', [span('ClaudeContextColumnTitle', 'Category')], { role: 'columnheader' }),
      div('ClaudeContextTokens', [span('ClaudeContextColumnTitle', 'Tokens')], { role: 'columnheader' }),
      div('ClaudeContextPercent', [span('ClaudeContextColumnTitle', '%')], { role: 'columnheader' }),
    ],
    { role: 'row' },
  )
  return div('ClaudeContextTable', [header, ...rows.map(renderRow)], { ariaLabel: 'Context usage by category', role: 'table' })
}

/**
The context usage of the chat, like in the Claude Code VS Code extension: the
model, the used tokens of the context window, the Compact button, a bar with a
segment for each category and a table of the categories.
*/
export const renderContextUsage = (usage: Readonly<ContextUsage>): readonly TreeNode[] => {
  const rows = getContextUsageRows(usage)
  const model = usage.model ? [paragraph('ClaudeContextModel', getModelDisplayName(usage.model))] : []
  const total = paragraph('ClaudeContextTotal', formatContextTotal(usage.totalTokens, usage.maxTokens, usage.percentage))
  const summary = div('ClaudeContextSummary', [
    div('ClaudeContextSummaryText', [...model, total]),
    button(contextCompactName, contextCompactLabel, 'ClaudeContextCompact'),
  ])
  return [summary, renderBar(usage, rows), renderTable(rows)]
}

const renderContextEmpty = (): TreeNode =>
  div('ClaudeContextEmpty', [paragraph('ClaudeContextEmptyTitle', contextEmptyTitle), paragraph('ClaudeContextEmptyText', contextEmptyText)])

// Like the other dialogs, the error offers to read the context usage again.
const renderContextError = (error: string): TreeNode =>
  div(
    'ClaudeContextError',
    [span('ClaudeContextErrorText', `${contextLoadErrorPrefix}${error}`), button(contextRetryName, contextRetryLabel, 'ClaudeContextRetry')],
    {
      role: 'alert',
    },
  )

export const renderContextContent = (dialog: Readonly<ContextDialogState>): readonly TreeNode[] => {
  if (dialog.noSession) {
    return [renderContextEmpty()]
  }
  const error = dialog.error || dialog.usage?.error || ''
  if (error) {
    return [renderContextError(error)]
  }
  if (!dialog.usage || dialog.loading) {
    return [paragraph('ClaudeContextLoading', contextLoadingText)]
  }
  return renderContextUsage(dialog.usage)
}

const contextDialogOptions: DialogOptions = {
  classNames: {
    close: 'ClaudeContextDialogClose',
    dialog: 'ClaudeContextDialog',
    header: 'ClaudeContextDialogHeader',
    title: 'ClaudeContextDialogTitle',
  },
  closeName: contextDialogCloseName,
  title: contextDialogTitle,
}

/**
The Context usage dialog of the /context command, over the chat like the
dialog of the Claude Code VS Code extension: how much of the context window of
the chat is used, an empty state before the first prompt, or why it could not
be read. See RenderDialog.
*/
export const renderContextDialog = (dialog: Readonly<ContextDialogState>): TreeNode => {
  if (!dialog.visible) {
    return renderClosedDialog()
  }
  return renderDialog(contextDialogOptions, [div('ClaudeContextDialogBody', [...renderContextContent(dialog)])])
}
