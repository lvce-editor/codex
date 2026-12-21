// cspell:ignore ultracode

/**
The `--model`, `--effort` and Ultracode options of a new prompt. The defaults
are left out, so the Claude CLI uses its own default model, effort and mode.
*/
export const getModelRunOptions = (
  selectedModel: string,
  selectedEffort: string,
  selectedUltracode = false,
  selectedOutputStyle = '',
): { readonly effort?: string; readonly model?: string; readonly outputStyle?: string; readonly ultracode?: boolean } => ({
  ...(selectedModel && { model: selectedModel }),
  ...(selectedEffort && { effort: selectedEffort }),
  ...(selectedUltracode && { ultracode: true }),
  ...(selectedOutputStyle && { outputStyle: selectedOutputStyle }),
})
