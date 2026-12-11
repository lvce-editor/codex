import type {
  AccountStatus,
  ConfigureOptions,
  ListFilesOptions,
  MockClaudeData,
  RewindFilesOptions,
  RunSnapshot,
  StartRunOptions,
} from './parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner } from './parts/ClaudeRunner/ClaudeRunner.ts'
import { listWorkspaceFiles } from './parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'

export {
  ClaudeRunner,
  getClaudeArgs,
  parseAccountStatus,
} from './parts/ClaudeRunner/ClaudeRunner.ts'

const runner = new ClaudeRunner()

export const commandMap = {
  'Claude.configure': (options: Readonly<ConfigureOptions>): void =>
    runner.configure(options),
  'Claude.getAccount': (): Promise<AccountStatus> => runner.getAccount(),
  'Claude.listFiles': (
    cwd: string,
    options?: Readonly<ListFilesOptions>,
  ): Promise<readonly string[]> => listWorkspaceFiles(cwd, options),
  'Claude.readRun': (
    runId: string,
    afterVersion?: number,
  ): Promise<RunSnapshot> => runner.read(runId, afterVersion),
  'Claude.rewindFiles': (
    options: Readonly<RewindFilesOptions>,
  ): Promise<void> => runner.rewindFiles(options),
  'Claude.startRun': (options: Readonly<StartRunOptions>): RunSnapshot =>
    runner.start(options),
  'Claude.stopRun': (runId: string): RunSnapshot => runner.stop(runId),
  'Claude.test.useMockData': (data: Readonly<MockClaudeData>): void =>
    runner.useMockData(data),
}
