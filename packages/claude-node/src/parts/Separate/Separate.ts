export const separate = (output: string): string => {
  if (!output || output.endsWith('\n\n')) {
    return output
  }
  return output.endsWith('\n') ? `${output}\n` : `${output}\n\n`
}
