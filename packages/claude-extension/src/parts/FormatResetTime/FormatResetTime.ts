export const formatResetTime = (resetsAt: number): string => {
  if (!resetsAt) {
    return ''
  }
  return new Date(resetsAt * 1000).toLocaleString(undefined, {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
  })
}
