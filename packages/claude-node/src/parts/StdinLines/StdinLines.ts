import { createInterface, type Interface } from 'node:readline'

/**
Reads stdin line by line, for the mock CLI, which answers control responses
while stdin stays open.
*/
export class StdinLines {
  private readonly lines: AsyncIterator<string>
  private readonly reader: Interface

  constructor() {
    this.reader = createInterface({ input: process.stdin })
    this.lines = this.reader[Symbol.asyncIterator]()
  }

  // The next line, or undefined when stdin ended.
  async next(): Promise<string | undefined> {
    const { done, value } = await this.lines.next()
    return done ? undefined : value
  }

  close(): void {
    this.reader.close()
    process.stdin.destroy()
  }
}
