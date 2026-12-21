import type { PlanLineRange } from '../PlanCard/PlanCard.ts'
import { planLinePrefix } from '../GetPlanLineName/GetPlanLineName.ts'

const isLineIndex = (value: number): boolean => Number.isSafeInteger(value) && value >= 0

/**
The lines of a click name of getPlanLineName, or undefined for other names.
*/
export const parsePlanLineName = (name: string): PlanLineRange | undefined => {
  if (!name.startsWith(planLinePrefix)) {
    return undefined
  }
  const [first = '', last = ''] = name.slice(planLinePrefix.length).split(':', 2)
  const firstLine = first ? Number(first) : NaN
  const lastLine = last ? Number(last) : NaN
  if (!isLineIndex(firstLine) || !isLineIndex(lastLine) || lastLine < firstLine) {
    return undefined
  }
  return { firstLine, lastLine }
}
