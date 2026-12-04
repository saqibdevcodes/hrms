export const attendanceDatePresets = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last7Days', label: 'Last 7 days' },
  { value: 'last30Days', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'thisYear', label: 'This year' },
  { value: 'lastYear', label: 'Last year' },
  { value: 'allTime', label: 'All time' },
] as const

export type AttendanceDatePreset = (typeof attendanceDatePresets)[number]['value']

export function getAttendanceDateRange(preset: AttendanceDatePreset, now = new Date()) {
  const today = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
  const date = new Date(`${today}T00:00:00.000Z`)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const format = (value: Date) => value.toISOString().slice(0, 10)
  let startDate = today
  let endDate = today

  switch (preset) {
    case 'yesterday':
      date.setUTCDate(date.getUTCDate() - 1)
      startDate = endDate = format(date)
      break
    case 'last7Days':
    case 'last30Days':
      date.setUTCDate(date.getUTCDate() - (preset === 'last7Days' ? 6 : 29))
      startDate = format(date)
      break
    case 'thisMonth':
      startDate = format(new Date(Date.UTC(year, month, 1)))
      endDate = format(new Date(Date.UTC(year, month + 1, 0)))
      break
    case 'thisYear':
      startDate = `${year}-01-01`
      endDate = `${year}-12-31`
      break
    case 'lastYear':
      startDate = `${year - 1}-01-01`
      endDate = `${year - 1}-12-31`
      break
    case 'allTime':
      startDate = endDate = ''
      break
  }

  return { startDate, endDate, allTime: preset === 'allTime' }
}
