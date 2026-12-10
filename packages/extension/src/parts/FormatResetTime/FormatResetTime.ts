export const formatResetTime = (
  resetsAt: number | null,
  now: number = Date.now(),
): string => {
  if (!resetsAt) {
    return ''
  }
  const date = new Date(resetsAt * 1000)
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  const sameDay = new Date(now).toDateString() === date.toDateString()
  if (sameDay) {
    return `resets ${time}`
  }
  const day = date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  })
  return `resets ${time} on ${day}`
}
