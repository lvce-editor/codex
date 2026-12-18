const pad = (value: number): string => String(value).padStart(2, '0')

/**
The name of the file that Export session saves, such as
`claude-session-2026-12-18-224501.txt` in local time. Later attempts in the same
second get a number, such as `claude-session-2026-12-18-224501-2.txt`.
*/
export const getExportFileName = (date: Readonly<Date>, attempt = 1): string => {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  const suffix = attempt > 1 ? `-${attempt}` : ''
  return `claude-session-${day}-${time}${suffix}.txt`
}
