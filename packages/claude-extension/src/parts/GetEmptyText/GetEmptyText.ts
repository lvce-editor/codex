// cspell:ignore menuitemradio

import { getWorkspaceKind } from '../GetWorkspaceKind/GetWorkspaceKind.ts'

export const getEmptyText = (cwd: string): string =>
  getWorkspaceKind(cwd) === 'remote'
    ? 'Ask Claude to explain, fix or write code in this workspace. It runs on the remote host through the claude CLI.'
    : 'Ask Claude to explain, fix or write code in this workspace. It runs locally through the claude CLI.'
