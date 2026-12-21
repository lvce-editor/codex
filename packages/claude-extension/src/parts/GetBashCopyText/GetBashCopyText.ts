import { getInputString } from '../GetInputString/GetInputString.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The text that the Copy command button of a Bash card copies: the whole command
as Claude sent it, with all of its lines and without the truncation of the
card. Other tools, and a Bash call whose input has no command yet, have
nothing to copy.
*/
export const getBashCopyText = (name: string, input: string): string => {
  if (name !== 'Bash') {
    return ''
  }
  return getInputString(parseInput(input), 'command')
}
