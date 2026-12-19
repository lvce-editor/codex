import { executeCommand } from '@lvce-editor/api'
import type { HighlightedLine } from '../HighlightedCode/HighlightedCode.ts'
import { findSyntaxLanguage } from '../FindSyntaxLanguage/FindSyntaxLanguage.ts'
import { getCodeFence } from '../GetCodeFence/GetCodeFence.ts'
import { getSyntaxLanguages } from '../GetSyntaxLanguages/GetSyntaxLanguages.ts'
import { parseHighlightedCode } from '../ParseHighlightedCode/ParseHighlightedCode.ts'

/**
Tokenizes a fenced code block with the syntax highlighting of the editor. The
markdown worker renders the block with the tokenizer of the language, using
the syntax highlighting worker, like the code blocks of extension READMEs.
undefined for a language without a tokenizer.
*/
export const tokenizeCodeBlock = async (fenceLanguage: string, lines: readonly string[]): Promise<readonly HighlightedLine[] | undefined> => {
  const language = findSyntaxLanguage(await getSyntaxLanguages(), fenceLanguage)
  if (!language) {
    return undefined
  }
  const code = lines.join('\n')
  const fence = getCodeFence(code)
  const markdown = `${fence}${language.id}\n${code}\n${fence}`
  const html = await executeCommand('Markdown.renderMarkdown', markdown, { languages: [language] })
  return parseHighlightedCode(html, lines)
}
