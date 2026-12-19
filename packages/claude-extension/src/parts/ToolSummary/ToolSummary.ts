// Picks the most telling input of a tool call, such as the command of Bash or
// the file of Read, to show next to the tool name.

export const summaryKeys: readonly string[] = ['command', 'file_path', 'notebook_path', 'path', 'pattern', 'url', 'query', 'description', 'prompt']

export const maximumSummaryLength = 120

export const maximumResultLines = 12

// The lines of a tool result shown before its Show more button.
export const maximumToolResultLines = 8
