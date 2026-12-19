import type { OutputChannel } from '@lvce-editor/api'
import { createOutputChannel, openOutputView } from '@lvce-editor/api'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

export const outputChannelId = 'claude-code'

const state: { channel: OutputChannel | undefined } = {
  channel: undefined,
}

/**
Shows the exit and the stderr of a failed CLI process in the Output view. The
channel holds the failure of the latest Show logs click, so it is replaced
each time.
*/
export const showErrorLogs = async (entry: Readonly<ClaudeEntry>): Promise<void> => {
  // Created on first use, which is after the extension is activated.
  if (!state.channel) {
    state.channel = createOutputChannel(outputChannelId)
  }
  const lines = entry.errorDetail ? [entry.error, '', entry.errorDetail] : [entry.error]
  await state.channel.replace(lines.join('\n'))
  await openOutputView({ channel: outputChannelId })
}
