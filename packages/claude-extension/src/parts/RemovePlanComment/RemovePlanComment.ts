import type { PlanCardState } from '../PlanCard/PlanCard.ts'

export const removePlanComment = (card: Readonly<PlanCardState>, index: number): PlanCardState => {
  if (!Number.isSafeInteger(index) || index < 0 || index >= card.comments.length) {
    return card
  }
  return { ...card, comments: card.comments.filter((_, commentIndex) => commentIndex !== index) }
}
