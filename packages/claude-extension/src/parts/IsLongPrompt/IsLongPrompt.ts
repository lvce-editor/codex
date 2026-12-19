/**
The number of lines a prompt shows before it is clamped.
*/
export const maximumPromptLines = 3

/**
The number of characters that wraps a prompt past the clamped lines in a narrow
side bar. About 35 characters fit on a line there, so 100 characters is
conservative: a prompt that is clamped with room to spare still has a toggle,
and only a prompt that fits is shown in full without one.
*/
export const maximumPromptCharacters = 100

/**
Whether a prompt is long enough to be clamped with a toggle to expand it. A
prompt is long when it has more lines than the clamped lines, or more
characters than fit in them, so a single long line without spaces counts too.
*/
export const isLongPrompt = (prompt: string): boolean => prompt.split('\n').length > maximumPromptLines || prompt.length > maximumPromptCharacters
