import type { SyntaxLanguage } from '../SyntaxLanguage/SyntaxLanguage.ts'

const leadingDot = /^\./

const matches = (language: Readonly<SyntaxLanguage>, name: string): boolean =>
  language.id.toLowerCase() === name ||
  Boolean(language.aliases?.some((alias) => alias.toLowerCase() === name)) ||
  Boolean(language.extensions?.some((extension) => extension.replace(leadingDot, '').toLowerCase() === name))

/**
The language of a fence such as ```js: matched by id, alias or file extension,
like the code blocks of the markdown preview. undefined for an unknown
language.
*/
export const findSyntaxLanguage = (languages: readonly SyntaxLanguage[], fenceLanguage: string): SyntaxLanguage | undefined => {
  const name = fenceLanguage.trim().toLowerCase()
  if (!name) {
    return undefined
  }
  return languages.find((language) => matches(language, name))
}
