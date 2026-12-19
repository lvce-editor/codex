/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { StdinLines } from '../StdinLines/StdinLines.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'
import { getString } from '../GetString/GetString.ts'
import { isPromptLine } from '../IsPromptLine/IsPromptLine.ts'
import { parseJsonLine } from '../ParseJsonLine/ParseJsonLine.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Reads the stdin of the mock CLI while it writes a turn, like the Claude CLI,
which keeps reading prompts, control responses and interrupt requests.
*/
export class MockCliInput {
  private ended = false
  // How many interrupt control requests arrived. A turn is interrupted when
  // the count is higher than when it started.
  private interruptCount = 0
  private readonly prompts: string[] = []
  private readonly responses = new Map<string, unknown>()
  private readonly stdin: StdinLines
  private readonly waiters = new Set<() => void>()
  private readonly write: (line: string) => void

  constructor(stdin: StdinLines, write: (line: string) => void) {
    this.stdin = stdin
    this.write = write
  }

  private async readLines(): Promise<void> {
    let line = await this.stdin.next()
    while (line !== undefined) {
      this.handleLine(line)
      line = await this.stdin.next()
    }
    this.ended = true
    this.notify()
  }

  private handleLine(line: string): void {
    if (isPromptLine(line)) {
      this.prompts.push(line)
      this.notify()
      return
    }
    const event = parseJsonLine(line)
    if (!isRecord(event)) {
      return
    }
    const type = getString(event, 'type')
    if (type === 'control_response' && isRecord(event.response)) {
      this.responses.set(getString(event.response, 'request_id'), event)
      this.notify()
      return
    }
    // Like the Claude CLI, an interrupt ends the current turn and is answered.
    if (!(type === 'control_request' && isRecord(event.request) && getString(event.request, 'subtype') === 'interrupt')) {
      return
    }

    this.interruptCount++
    this.write(getControlResponse(getString(event, 'request_id'), { still_queued: [] }))
    this.notify()
  }

  private notify(): void {
    const waiters = [...this.waiters]
    this.waiters.clear()
    for (const waiter of waiters) {
      waiter()
    }
  }

  // Waits until the check is true or stdin ended.
  private async waitUntil(check: () => boolean): Promise<void> {
    while (!check() && !this.ended) {
      const { promise, resolve } = Promise.withResolvers<void>()
      this.waiters.add(resolve)
      await promise
    }
  }

  get interrupts(): number {
    return this.interruptCount
  }

  // Reads stdin until it ends.
  start(): void {
    void this.readLines()
  }

  /**
  The next prompt line, or undefined when stdin ended.
  */
  async nextPrompt(): Promise<string | undefined> {
    await this.waitUntil(() => this.prompts.length > 0)
    return this.prompts.shift()
  }

  /**
  The control response to a request, or undefined when stdin ended or the turn
  was interrupted meanwhile.
  */
  async waitForResponse(requestId: string, interrupts: number): Promise<unknown> {
    await this.waitUntil(() => this.responses.has(requestId) || this.interruptCount > interrupts)
    const response = this.responses.get(requestId)
    this.responses.delete(requestId)
    return response
  }

  // Waits until the turn is interrupted or stdin ended.
  async waitForInterrupt(interrupts: number): Promise<void> {
    await this.waitUntil(() => this.interruptCount > interrupts)
  }

  // Waits for the given time, or less when the turn is interrupted.
  async sleep(ms: number, interrupts: number): Promise<void> {
    let elapsed = false
    const timer = setTimeout(() => {
      elapsed = true
      this.notify()
    }, ms)
    await this.waitUntil(() => elapsed || this.interruptCount > interrupts)
    clearTimeout(timer)
  }

  close(): void {
    this.stdin.close()
  }
}
