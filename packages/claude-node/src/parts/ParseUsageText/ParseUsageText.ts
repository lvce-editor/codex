import type { UsageLimit, UsagePeriod, UsageReport, UsageTip } from '../ClaudeTypes/ClaudeTypes.ts'

// Reads the text of the /usage command of the Claude CLI, for example:
//
// You are currently using your subscription to power your Claude Code usage
//
// Current session: 31% used · 3h 36m of 5h · resets Dec 18, 5:50pm (UTC)
// Current week (all models): 15% used · day 4 of 7 · resets Dec 21, 9pm (UTC)
//
// What's contributing to your usage?
// Approximate · sessions on this machine only · shares overlap
//
// Last 24h · 13000 requests · 199 sessions
//   63%  Start fresh when you switch tasks · run /clear
//   Top skills: /review 4%
//
// Lines that do not match are kept in the text of the report only.

export const usageSeparator = ' · '

const usedMarker = '% used'

const resetsPrefix = 'resets '

const periodPrefix = 'Last '

const contributingPrefix = "What's contributing"

const parsePercent = (value: string): number | undefined => {
  const trimmed = value.trim()
  const percent = Number(trimmed)
  return trimmed && Number.isFinite(percent) && percent >= 0 ? percent : undefined
}

const splitFirst = (value: string): readonly [string, string] => {
  const index = value.indexOf(usageSeparator)
  return index === -1 ? [value.trim(), ''] : [value.slice(0, index).trim(), value.slice(index + usageSeparator.length).trim()]
}

export const parseUsageLimit = (line: string): UsageLimit | undefined => {
  const trimmed = line.trim()
  const markerIndex = trimmed.indexOf(usedMarker)
  const colonIndex = trimmed.lastIndexOf(':', markerIndex)
  if (markerIndex === -1 || colonIndex <= 0) {
    return undefined
  }
  const percent = parsePercent(trimmed.slice(colonIndex + 1, markerIndex))
  if (percent === undefined) {
    return undefined
  }
  const parts = trimmed
    .slice(markerIndex + usedMarker.length)
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)
  const reset = parts.find((part) => part.startsWith(resetsPrefix))
  return {
    detail: parts.filter((part) => part !== reset).join(usageSeparator),
    name: trimmed.slice(0, colonIndex).trim(),
    percent: Math.min(100, percent),
    resetsAt: reset ? reset.slice(resetsPrefix.length) : '',
  }
}

/**
Reads an indented line such as "  63%  Start fresh · run /clear".
*/
export const parseUsageTip = (line: string): UsageTip | undefined => {
  const trimmed = line.trim()
  const percentIndex = trimmed.indexOf('%')
  if (line === trimmed || percentIndex === -1) {
    return undefined
  }
  const percent = parsePercent(trimmed.slice(0, percentIndex))
  const rest = trimmed.slice(percentIndex + 1).trim()
  if (percent === undefined || !rest) {
    return undefined
  }
  const [title, detail] = splitFirst(rest)
  return { detail, percent, title }
}

const isPeriodLine = (line: string): boolean => line.startsWith(periodPrefix)

const parsePeriod = (lines: readonly string[], start: number, end: number): UsagePeriod => {
  const [label, detail] = splitFirst(lines[start].trim())
  const body = lines.slice(start + 1, end).filter((line) => line.trim())
  const tips = body.map(parseUsageTip)
  return {
    detail,
    extra: body.filter((_line, index) => !tips[index]).map((line) => line.trim()),
    label,
    tips: tips.filter((tip): tip is UsageTip => Boolean(tip)),
  }
}

const parsePeriods = (lines: readonly string[]): readonly UsagePeriod[] => {
  const starts = lines.map((line, index) => (isPeriodLine(line) ? index : -1)).filter((index) => index !== -1)
  return starts.map((start, index) => parsePeriod(lines, start, starts[index + 1] ?? lines.length))
}

export const parseUsageText = (text: string): UsageReport => {
  const lines = text.split('\n')
  const contributingIndex = lines.findIndex((line) => line.trimStart().startsWith(contributingPrefix))
  const head = contributingIndex === -1 ? lines : lines.slice(0, contributingIndex)
  const tail = contributingIndex === -1 ? [] : lines.slice(contributingIndex + 1)
  const limits = head.map(parseUsageLimit).filter((limit): limit is UsageLimit => Boolean(limit))
  const firstLimitIndex = head.findIndex((line) => parseUsageLimit(line))
  const summary = head.slice(0, firstLimitIndex === -1 ? head.length : firstLimitIndex).find((line) => line.trim()) || ''
  const firstPeriodIndex = tail.findIndex(isPeriodLine)
  const note = tail.slice(0, firstPeriodIndex === -1 ? tail.length : firstPeriodIndex).find((line) => line.trim()) || ''
  return {
    error: '',
    limits,
    note: note.trim(),
    periods: parsePeriods(tail),
    summary: summary.trim(),
    text,
  }
}
