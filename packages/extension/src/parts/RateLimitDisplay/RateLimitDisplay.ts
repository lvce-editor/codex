export interface RateLimitRow {
  readonly bar: string
  readonly label: string
  readonly remaining: string
  readonly reset: string
}

export const barWidth = 20

export const minutesPerHour = 60

export const minutesPerDay = 24 * minutesPerHour

export const minutesPerWeek = 7 * minutesPerDay
