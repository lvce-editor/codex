import type { OutputChannel } from '@lvce-editor/api'
import { createOutputChannel, openOutputView } from '@lvce-editor/api'

export const outputChannelId = 'claude-code'

const state: { channel: OutputChannel | undefined } = {
  channel: undefined,
}

/**
Replaces the text of the Claude Code output channel and shows it in the Output
view, for example the logs of the Show Logs command.
*/
export const showOutput = async (text: string): Promise<void> => {
  // Created on first use, which is after the extension is activated.
  if (!state.channel) {
    state.channel = createOutputChannel(outputChannelId)
  }
  await state.channel.replace(text)
  await openOutputView({ channel: outputChannelId })
}
