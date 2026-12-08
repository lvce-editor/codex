import type { TestApi } from '@lvce-editor/test-with-playwright'

type Command = TestApi['Command']

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

export interface MockClaudeData {
  readonly chunks?: readonly string[]
  readonly delayMs?: number
  readonly exitCode?: number
  readonly hang?: boolean
  readonly isError?: boolean
  readonly resultText?: string
  readonly sessionId?: string
  readonly stderr?: string
}

export const setPrompt = async (
  Command: Command,
  value: string,
): Promise<void> => {
  const components = (await Command.execute(
    'ComponentState.getComponents',
  )) as readonly ComponentInfo[]
  const component = components.find((item) => item.moduleId === 'ExtensionView')
  if (!component) {
    throw new Error('Expected Claude extension view')
  }
  await Command.execute(
    'Viewlet.executeViewletCommand',
    component.uid,
    'handleInput',
    'prompt',
    value,
  )
}

export const useMockDataAndShowClaude = async (
  Command: Command,
  data: Readonly<MockClaudeData> = {},
): Promise<void> => {
  await Command.executeExtensionCommand('claude.show', data)
}

export const submitPrompt = async (
  Command: Command,
  value: string,
): Promise<void> => {
  await setPrompt(Command, value)
  await Command.executeExtensionCommand('claude.submit')
}
