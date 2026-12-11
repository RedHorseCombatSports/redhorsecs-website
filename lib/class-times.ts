import { classes } from "@/lib/site"

/** The gym's time zone. Visitors anywhere see the schedule in Oklahoma City time. */
export const GYM_TZ = "America/Chicago"

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

type Class = (typeof classes)[number]

/** "3–4 PM" or "10–11 AM" → minutes after midnight. The AM/PM applies to the end time. */
export function parseTime(time: string): { start: number; end: number } {
  const m = time.match(/(\d{1,2})(?::(\d{2}))?\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i)
  if (!m) throw new Error(`Can't read class time "${time}"`)
  const pm = m[5].toUpperCase() === "PM"
  const to24 = (h: number) => (h % 12) + (pm ? 12 : 0)
  const end = to24(+m[3]) * 60 + +(m[4] ?? 0)
  let start = to24(+m[1]) * 60 + +(m[2] ?? 0)
  if (start > end) start -= 12 * 60 // e.g. "11–1 PM": the start is AM
  return { start, end }
}

/** Day index (0 = Sunday) and minutes after midnight, in gym time. */
export function gymNow(date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TZ,
    weekday: "long",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  return { day: DAYS.indexOf(get("weekday")), minutes: +get("hour") * 60 + +get("minute") }
}

export type Status = "now" | "next" | "later" | "done"
export type Session = Class & { start: number; end: number; status: Status; dayOffset: number }

const sessionsOn = (day: number) =>
  classes
    .filter((c) => c.days.includes(DAYS[day]))
    .map((c) => ({ ...c, ...parseTime(c.time) }))
    .sort((a, b) => a.start - b.start)

/**
 * Today's classes with a status each, ordered so the class on now is on top, then the next one,
 * then the rest of today, with finished classes at the bottom. When nothing is left today,
 * `upcoming` is the first class on a later day.
 */
export function today({ day, minutes }: { day: number; minutes: number }) {
  const list = sessionsOn(day)
  let nextTaken = false
  const sessions: Session[] = list.map((s) => {
    let status: Status
    if (s.end <= minutes) status = "done"
    else if (s.start <= minutes) status = "now"
    else if (!nextTaken) {
      status = "next"
      nextTaken = true
    } else status = "later"
    return { ...s, status, dayOffset: 0 }
  })
  const rank: Record<Status, number> = { now: 0, next: 1, later: 2, done: 3 }
  sessions.sort((a, b) => rank[a.status] - rank[b.status] || a.start - b.start)

  let upcoming: Session | undefined = sessions.find((s) => s.status === "next")
  if (!upcoming) {
    for (let i = 1; i <= 7 && !upcoming; i++) {
      const first = sessionsOn((day + i) % 7)[0]
      if (first) upcoming = { ...first, status: "next", dayOffset: i }
    }
  }
  return { sessions, upcoming }
}
