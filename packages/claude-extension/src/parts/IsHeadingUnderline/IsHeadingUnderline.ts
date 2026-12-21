// A heading underline of three or more `-` with at most three leading spaces. Under a paragraph line
// it makes the paragraph a level 2 heading, so `Title` followed by `---` is a heading and not a rule.
const headingUnderlinePattern = /^ {0,3}-{3,}[ \t]*$/

export const isHeadingUnderline = (line: string): boolean => headingUnderlinePattern.test(line)
