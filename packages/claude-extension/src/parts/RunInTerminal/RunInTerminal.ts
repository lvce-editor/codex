import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'

export interface TerminalExecution {
  readonly args: readonly string[]
  readonly command: string
  readonly cwd: string
}

/**
Starts a process in a new integrated terminal, where the user can answer its
prompts. Isolated extensions ask the extension management worker, which checks
the terminal.execute permission of extension.json. The terminal does not report
when the process exits.
*/
export const runInTerminal = async (execution: Readonly<TerminalExecution>): Promise<void> => {
  await ExtensionManagementWorker.invoke('Extensions.runInTerminal', execution)
}
