import type { UsagePeriod, UsageReport } from '../ClaudeTypes/ClaudeTypes.ts'
import { usagePeriodOptions, type UsagePeriodId } from '../UsagePanel/UsagePanel.ts'

/**
The period of the report for the Day or Week toggle: "Last 24h" or "Last 7d"
of the /usage command, or else the first or second period.
*/
export const getUsagePeriod = (report: Readonly<UsageReport>, id: UsagePeriodId): UsagePeriod | undefined => {
  const index = usagePeriodOptions.findIndex((option) => option.id === id)
  const { match } = usagePeriodOptions[index]
  return report.periods.find((period) => period.label.includes(match)) || report.periods[index]
}
