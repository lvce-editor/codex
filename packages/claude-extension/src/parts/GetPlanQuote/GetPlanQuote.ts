import type { PlanLineRange } from '../PlanCard/PlanCard.ts'

/**
The source text of lines of the plan, without trailing blank lines.
*/
export const getPlanQuote = (plan: string, { firstLine, lastLine }: Readonly<PlanLineRange>): string =>
  plan
    .split('\n')
    .slice(firstLine, lastLine + 1)
    .join('\n')
    .trimEnd()
