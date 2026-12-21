/**
Rejected by withTimeout when a promise did not settle in time.
*/
export class TimeoutError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TimeoutError'
  }
}

/**
Settles like the promise, or rejects with a TimeoutError when it does not
settle within `ms` milliseconds. A call to the node process never settles when
its connection was lost, because pending calls are not rejected.
*/
export const withTimeout = async <T>(promise: Readonly<Promise<T>>, ms: number, message: string): Promise<T> => {
  let timer: ReturnType<typeof globalThis.setTimeout> | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = globalThis.setTimeout(() => reject(new TimeoutError(message)), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    globalThis.clearTimeout(timer)
  }
}
