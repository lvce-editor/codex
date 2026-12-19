const backtickRuns = /`+/g

// A fence of backticks longer than any run of backticks in the code, so that
// the code cannot close the block early.
export const getCodeFence = (code: string): string => {
  let longest = 0
  for (const match of code.matchAll(backtickRuns)) {
    longest = Math.max(longest, match[0].length)
  }
  return '`'.repeat(Math.max(3, longest + 1))
}
