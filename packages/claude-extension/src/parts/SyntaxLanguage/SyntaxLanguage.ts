// A language of an extension that the editor can syntax highlight, see
// Extensions.getLanguages. tokenize is the url of its tokenizer.
export interface SyntaxLanguage {
  readonly aliases?: readonly string[]
  readonly extensions?: readonly string[]
  readonly id: string
  readonly tokenize: string
}
