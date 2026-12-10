export const delay = async (ms: number): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<void>()
  globalThis.setTimeout(resolve, ms)
  await promise
}
