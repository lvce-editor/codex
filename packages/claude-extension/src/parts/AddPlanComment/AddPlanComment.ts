import type { PlanCardState } from '../PlanCard/PlanCard.ts'
import { getPlanQuote } from '../GetPlanQuote/GetPlanQuote.ts'

/**
Adds the comment of the comment field to the selected lines, and clears the
field and the selection. An empty comment is not added.
*/
export const addPlanComment = (card: Readonly<PlanCardState>): PlanCardState => {
  const comment = card.commentDraft.trim()
  const { selection } = card
  if (!comment || !selection) {
    return card
  }
  const quote = getPlanQuote(card.pending.plan, selection)
  return {
    ...card,
    commentDraft: '',
    comments: [...card.comments, { comment, firstLine: selection.firstLine, lastLine: selection.lastLine, quote }],
    selection: null,
  }
}
