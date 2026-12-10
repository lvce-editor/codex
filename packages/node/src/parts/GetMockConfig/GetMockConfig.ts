/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */

import type { MockData } from '../MockCodexTypes/MockCodexTypes.ts'
import { defaultMockConfig } from '../MockSettings/MockSettings.ts'

export const getMockConfig = (
  data: Readonly<MockData>,
): Readonly<Record<string, unknown>> => data.config || defaultMockConfig
