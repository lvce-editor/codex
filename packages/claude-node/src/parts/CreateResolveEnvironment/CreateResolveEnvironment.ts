import { homedir } from 'node:os'
import type { ResolveEnvironment } from '../ResolveClaudeExecutable/ResolveClaudeExecutable.ts'
import { isExecutableFile } from '../IsExecutableFile/IsExecutableFile.ts'
import { listDirectory } from '../ListDirectory/ListDirectory.ts'

export const createResolveEnvironment = (): ResolveEnvironment => ({
  env: process.env,
  homeDirectory: homedir(),
  isExecutableFile: (path) => isExecutableFile(path, process.platform),
  listDirectory,
  platform: process.platform,
})
