import { stripAnsi } from '../StripAnsi/StripAnsi.ts'

// The lines of a tool result without its ANSI sequences and trailing blank lines.
export const getToolResultLines = (result: string): readonly string[] => stripAnsi(result).trimEnd().split('\n')
