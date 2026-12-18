import type { RunStatus } from '../ClaudeTypes/ClaudeTypes.ts'

/**
A prompt that was submitted while Claude worked. It is sent when the run that
is active ends, see shouldRunQueueAfter.
*/
export interface QueuedPrompt {
  readonly attachments: readonly string[]
  readonly prompt: string
}

/**
Adds a prompt to the end of the queue. An empty prompt is not queued. The
attachments are copied, because the composer clears its own list.
*/
export const enqueuePrompt = (queue: readonly QueuedPrompt[], prompt: string, attachments: readonly string[]): readonly QueuedPrompt[] => {
  const text = prompt.trim()
  if (!text) {
    return queue
  }
  return [...queue, { attachments: [...attachments], prompt: text }]
}

/**
Removes the prompt at an index, as shown in the transcript. The removed prompt
is never sent.
*/
export const withoutQueuedPromptAt = (queue: readonly QueuedPrompt[], index: number): readonly QueuedPrompt[] =>
  queue.filter((_item, itemIndex) => itemIndex !== index)

/**
Whether the queue is sent after a run with this status ended. A run the user
stopped keeps its queue: the prompts wait for the next prompt instead of
running without the user asking for them.
*/
export const shouldRunQueueAfter = (status: RunStatus): boolean => status === 'completed' || status === 'failed'

/**
The composer text and attachments that the queued prompts get back when the
chat changes before they were sent, so that no text is lost.
*/
export const getReturnedComposerState = (queue: readonly QueuedPrompt[]): { readonly attachments: readonly string[]; readonly prompt: string } => ({
  attachments: [...new Set(queue.flatMap((item) => item.attachments))],
  prompt: queue.map((item) => item.prompt).join('\n\n'),
})
