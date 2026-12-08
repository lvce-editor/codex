export class JsonLineDecoder {
  private buffer = ''
  private invalid = 0

  /**
  Number of non-empty lines that were not valid JSON.
  */
  get invalidLineCount(): number {
    return this.invalid
  }

  push(chunk: string): readonly unknown[] {
    const messages: unknown[] = []
    this.buffer += chunk
    while (true) {
      const newline = this.buffer.indexOf('\n')
      if (newline === -1) {
        return messages
      }
      const line = this.buffer.slice(0, newline)
      this.buffer = this.buffer.slice(newline + 1)
      if (!line.trim()) {
        continue
      }
      try {
        messages.push(JSON.parse(line))
      } catch {
        // Ignore output that is not part of the stream-json protocol.
        this.invalid++
      }
    }
  }
}
