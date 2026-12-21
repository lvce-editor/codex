// cspell:ignore ultracode

/**
The `--model`, `--effort`, thinking and Ultracode options of a new prompt. The
defaults are left out, so the Claude CLI uses its own default model, effort,
thinking and mode. Thinking is on by default, so only turning it off is passed.
*/
export const getModelRunOptions = (
  selectedModel: string,
  selectedEffort: string,
  selectedUltracode = false,
  selectedOutputStyle = '',
  selectedThinking = true,
): {
  readonly effort?: string
  readonly model?: string
  readonly outputStyle?: string
  readonly thinking?: boolean
  readonly ultracode?: boolean
} => ({
  ...(selectedModel && { model: selectedModel }),
  ...(selectedEffort && { effort: selectedEffort }),
  ...(!selectedThinking && { thinking: false }),
  ...(selectedUltracode && { ultracode: true }),
  ...(selectedOutputStyle && { outputStyle: selectedOutputStyle }),
})
