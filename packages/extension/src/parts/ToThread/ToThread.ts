import type { MockThread } from '../../../../node/src/parts/MockCodexTypes/MockCodexTypes.ts'
import type { CodexThread } from '../CodexTypes/CodexTypes.ts'

// Like a response from the node process, the result does not change when the
// store changes later.
// eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types
export const toThread = (thread: Readonly<MockThread>): CodexThread =>
  structuredClone(thread) as unknown as CodexThread
