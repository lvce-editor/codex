// The name of the Open transcript button of an Agent tool call. Clicking it
// shows the activity of the subagent, which the row shows when expanded.
export const getOpenAgentTranscriptName = (toolId: string): string => `openAgentTranscript:${toolId}`
