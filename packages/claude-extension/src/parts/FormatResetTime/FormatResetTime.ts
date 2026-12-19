export const formatResetTime = (resetsAt: number): string => {
  if (!resetsAt || !Number.isFinite(resetsAt)) {
    return ''
  }
  const date = new Date(resetsAt * 1000)
  // A time outside of the range of dates shows no time instead of
  // "Invalid Date".
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleString(undefined, {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
  })
}
