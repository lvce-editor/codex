const sideQuestionCommand = '/btw'

const whitespaceRegex = /\s/

/**
The question of a /btw prompt, such as "what is 2+2" for "/btw what is 2+2", an
empty string for "/btw" without a question, or undefined when the prompt is not
a /btw command.
*/
export const getSideQuestionPrompt = (prompt: string): string | undefined => {
  const trimmed = prompt.trim()
  if (trimmed === sideQuestionCommand) {
    return ''
  }
  if (!trimmed.startsWith(sideQuestionCommand) || !whitespaceRegex.test(trimmed.charAt(sideQuestionCommand.length))) {
    return undefined
  }
  return trimmed.slice(sideQuestionCommand.length).trim()
}
