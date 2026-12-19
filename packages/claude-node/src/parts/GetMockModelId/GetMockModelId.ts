const mockModelIds: Readonly<Record<string, string>> = {
  fable: 'claude-fable-5-2',
  haiku: 'claude-haiku-5-5',
  opus: 'claude-opus-5-5',
  sonnet: 'claude-sonnet-5-5',
}

/**
The model that the init event of the mock CLI reports for a `--model` alias,
like the Claude CLI, which resolves an alias to the latest model of that
family. Other values are reported as they are.
*/
export const getMockModelId = (alias: string): string => mockModelIds[alias] || alias
