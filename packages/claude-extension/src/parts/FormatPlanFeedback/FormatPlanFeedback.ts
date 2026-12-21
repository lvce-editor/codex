import type { PlanComment } from '../PlanCard/PlanCard.ts'

const quoteLines = (text: string): string =>
  text
    .split('\n')
    .map((line) => (line ? `> ${line}` : '>'))
    .join('\n')

/**
The feedback to send for the plan: each comment below its quoted plan lines,
then the text of "Tell Claude what to do instead".
*/
export const formatPlanFeedback = (comments: readonly PlanComment[], feedback: string): string => {
  const parts = comments.map((comment: Readonly<PlanComment>) => `${quoteLines(comment.quote)}\n${comment.comment}`)
  const text = feedback.trim()
  if (text) {
    parts.push(text)
  }
  return parts.join('\n\n')
}
