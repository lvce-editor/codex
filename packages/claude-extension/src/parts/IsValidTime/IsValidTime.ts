export const isValidTime = (time: number | undefined): time is number =>
  typeof time === 'number' && Number.isFinite(time) && time > 0
