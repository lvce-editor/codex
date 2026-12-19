/**
The number of lines of a text, such as the prompt: one more than the number of
line breaks, so an empty text has one line. Lines that only wrap are not
counted.
*/
export const getLineCount = (text: string): number => {
  let count = 1
  for (const char of text) {
    if (char === '\n') {
      count++
    }
  }
  return count
}
