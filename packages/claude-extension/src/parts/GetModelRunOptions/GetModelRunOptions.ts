// cspell:ignore ultracode

export interface ModelRunOptions {
  readonly effort?: string
  readonly fastMode?: boolean
  readonly model?: string
  readonly ultracode?: boolean
}

/**
The `--model`, `--effort`, Ultracode and fast mode options of a new prompt. The
defaults are left out, so the Claude CLI uses its own default model, effort and
modes.
*/
export const getModelRunOptions = (
  selectedModel: string,
  selectedEffort: string,
  selectedUltracode = false,
  selectedFastMode = false,
): ModelRunOptions => ({
  ...(selectedModel && { model: selectedModel }),
  ...(selectedEffort && { effort: selectedEffort }),
  ...(selectedUltracode && { ultracode: true }),
  ...(selectedFastMode && { fastMode: true }),
})
