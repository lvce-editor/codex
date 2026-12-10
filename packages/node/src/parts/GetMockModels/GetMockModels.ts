/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */

import type { MockData } from '../MockCodexTypes/MockCodexTypes.ts'
import { defaultMockModels } from '../MockSettings/MockSettings.ts'

export const getMockModels = (data: Readonly<MockData>): readonly unknown[] =>
  Array.isArray(data.models) ? data.models : defaultMockModels
