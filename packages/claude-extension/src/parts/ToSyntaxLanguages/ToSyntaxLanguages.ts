import type { SyntaxLanguage } from '../SyntaxLanguage/SyntaxLanguage.ts'

const getStringArray = (value: unknown): readonly string[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined
  }
  return value.filter((item): item is string => typeof item === 'string')
}

const toSyntaxLanguage = (value: unknown): SyntaxLanguage[] => {
  if (!value || typeof value !== 'object') {
    return []
  }
  const language = value as Readonly<Record<string, unknown>>
  if (typeof language.id !== 'string' || typeof language.tokenize !== 'string' || !language.id || !language.tokenize) {
    return []
  }
  const aliases = getStringArray(language.aliases)
  const extensions = getStringArray(language.extensions)
  return [
    {
      ...(aliases && { aliases }),
      ...(extensions && { extensions }),
      id: language.id,
      tokenize: language.tokenize,
    },
  ]
}

// The languages with a tokenizer, from the result of Extensions.getLanguages.
export const toSyntaxLanguages = (value: unknown): readonly SyntaxLanguage[] => {
  if (!Array.isArray(value)) {
    return []
  }
  return value.flatMap(toSyntaxLanguage)
}
