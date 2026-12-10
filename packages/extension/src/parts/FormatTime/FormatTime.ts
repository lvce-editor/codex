export const formatTime = (value: number): string => {
  if (!value) {
    return ''
  }
  return new Date(value * 1000).toLocaleString()
}
