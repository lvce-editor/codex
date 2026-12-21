import { getInputString } from '../GetInputString/GetInputString.ts'
import { getPartialInputString } from '../GetPartialInputString/GetPartialInputString.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The command of a Bash call, shown in full in the IN row of its card. While the
input is still streaming, the command is shown once its whole value has
arrived. Other tools have no command.
*/
export const getBashCommand = (name: string, input: string): string => {
  if (name !== 'Bash') {
    return ''
  }
  return getInputString(parseInput(input), 'command') || getPartialInputString(input, 'command')
}
