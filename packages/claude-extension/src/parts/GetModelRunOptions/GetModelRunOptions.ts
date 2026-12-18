/**
The `--model` and `--effort` options of a new prompt. The defaults are left
out, so the Claude CLI uses its own default model and effort.
*/
export const getModelRunOptions = (selectedModel: string, selectedEffort: string): { readonly effort?: string; readonly model?: string } => ({
  ...(selectedModel && { model: selectedModel }),
  ...(selectedEffort && { effort: selectedEffort }),
})
