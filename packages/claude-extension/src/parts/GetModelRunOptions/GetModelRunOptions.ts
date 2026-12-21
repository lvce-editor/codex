// cspell:ignore ultracode

export interface ModelRunOptions {
  readonly effort?: string
  readonly fastMode?: boolean
  readonly model?: string
  readonly outputStyle?: string
  readonly thinking?: boolean
  readonly ultracode?: boolean
}

/**
The `--model`, `--effort`, thinking, Ultracode and fast mode options of a new
prompt. The defaults are left out, so the Claude CLI uses its own default model,
effort, thinking and modes. Thinking is on by default, so only turning it off is
passed.
*/
export const getModelRunOptions = (
  selectedModel: string,
  selectedEffort: string,
  selectedUltracode = false,
  selectedOutputStyle = '',
  selectedThinking = true,
  selectedFastMode = false,
): ModelRunOptions => ({
  ...(selectedModel && { model: selectedModel }),
  ...(selectedEffort && { effort: selectedEffort }),
  ...(!selectedThinking && { thinking: false }),
  ...(selectedUltracode && { ultracode: true }),
  ...(selectedOutputStyle && { outputStyle: selectedOutputStyle }),
  ...(selectedFastMode && { fastMode: true }),
})
