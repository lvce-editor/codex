import type { PlanLineRange } from '../PlanCard/PlanCard.ts'

export const planLinePrefix = 'planLine:'

/**
The click name of a block of the plan, such as `planLine:4:4` for its fifth
source line.
*/
export const getPlanLineName = ({ firstLine, lastLine }: Readonly<PlanLineRange>): string => `${planLinePrefix}${firstLine}:${lastLine}`
