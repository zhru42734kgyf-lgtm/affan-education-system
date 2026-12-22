const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Today as YYYY-MM-DD on the school's clock, not the server's. */
export function getToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** The latest `count` school days up to `today`, oldest first. Sunday is off. */
export function schoolDays(today: string, count: number) {
  const cursor = new Date(`${today}T00:00:00Z`)
  const days: string[] = []
  while (days.length < count) {
    if (cursor.getUTCDay() !== 0) {
      days.unshift(cursor.toISOString().slice(0, 10))
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return days
}

export function weekday(date: string) {
  return weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()]
}

export function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return `${day} ${months[month - 1]} ${year}`
}
