import type { MockSession } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { parseTranscript } from '../ParseTranscript/ParseTranscript.ts'

/**
The records of a mock session transcript, read like a transcript file.
*/
export const getMockTranscript = (
  session: Readonly<MockSession>,
): readonly JsonRecord[] =>
  parseTranscript(
    session.lines
      .map((line) => (typeof line === 'string' ? line : JSON.stringify(line)))
      .join('\n'),
  )
