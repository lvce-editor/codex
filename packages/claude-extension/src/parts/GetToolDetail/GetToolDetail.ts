import { getInputString } from '../GetInputString/GetInputString.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'
import { truncate } from '../Truncate/Truncate.ts'

/**
The line below the header of a tool card. A Bash call with a description shows
its description in the header, so its command goes below; without a
description, the command is the header and there is no detail.
*/
export const getToolDetail = (name: string, input: string): string => {
  if (name !== 'Bash') {
    return ''
  }
  const record = parseInput(input)
  if (!getInputString(record, 'description')) {
    return ''
  }
  const command = getInputString(record, 'command')
  return command ? truncate(command) : ''
}
