const whitespace = /\s/

// The language is the first word of the info string after an opening fence,
// lowercased, for example `diff` for "```diff title". Empty when there is none.
export const getFenceLanguage = (line: string): string => {
  let info = line.trimStart()
  while (info.startsWith('`') || info.startsWith('~')) {
    info = info.slice(1)
  }
  const [language = ''] = info.trim().split(whitespace, 1)
  return language.toLowerCase()
}
