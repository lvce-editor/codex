import type { PlanCardState, PlanLineRange } from '../PlanCard/PlanCard.ts'
import { getPlanQuote } from '../GetPlanQuote/GetPlanQuote.ts'

const isSameRange = (a: Readonly<PlanLineRange> | null, b: Readonly<PlanLineRange>): boolean =>
  a !== null && a.firstLine === b.firstLine && a.lastLine === b.lastLine

/**
Selects lines of the plan to comment on. Clicking the selected lines again
deselects them. Lines without text cannot be selected.
*/
export const selectPlanLines = (card: Readonly<PlanCardState>, range: Readonly<PlanLineRange>): PlanCardState => {
  if (isSameRange(card.selection, range)) {
    return { ...card, selection: null }
  }
  if (!getPlanQuote(card.pending.plan, range).trim()) {
    return card
  }
  return { ...card, selection: { firstLine: range.firstLine, lastLine: range.lastLine } }
}
