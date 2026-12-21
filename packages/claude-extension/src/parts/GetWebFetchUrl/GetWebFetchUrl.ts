import { getInputString } from '../GetInputString/GetInputString.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The URL that a WebFetch call fetches, as written in its input, or an empty
string when the input has none, such as input that is still streaming.
*/
export const getWebFetchUrl = (input: string): string => getInputString(parseInput(input), 'url').trim()
