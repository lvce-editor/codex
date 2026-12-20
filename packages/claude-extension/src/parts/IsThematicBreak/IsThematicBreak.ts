// A thematic break (horizontal rule): three or more `-`, `*` or `_` characters, optionally separated by
// spaces or tabs, with at most three leading spaces. A line such as `- - -` is a break, not a list item.
const thematicBreakPattern = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/

export const isThematicBreak = (line: string): boolean => thematicBreakPattern.test(line)
