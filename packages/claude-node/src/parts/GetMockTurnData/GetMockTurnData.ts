import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'

/**
The mock data for one prompt: the first turn whose text the prompt contains
replaces the defaults of the mock data.
*/
export const getMockTurnData = (data: Readonly<MockClaudeData>, prompt: string): MockClaudeData => {
  const turn = data.turns?.find((candidate) => candidate.prompt && prompt.includes(candidate.prompt))
  if (!turn) {
    return data
  }
  const { prompt: _prompt, ...overrides } = turn
  return { ...data, ...overrides }
}
