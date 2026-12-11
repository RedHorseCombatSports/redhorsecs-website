"use client"

import * as React from "react"
import Link from "next/link"
import { LayoutGroup, motion } from "motion/react"
import { ArrowRightIcon } from "lucide-react"

import { DAYS, gymNow, today, type Session, type Status } from "@/lib/class-times"
import { cn } from "@/lib/utils"

const clock = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`
}

/** Testing aid: /schedule/?at=Thursday-17:30 shows the card as it looks at that gym time. */
function readOverride(): { day: number; minutes: number } | null {
  const at = new URLSearchParams(window.location.search).get("at")
  const m = at?.match(/^([a-z]+)-(\d{1,2}):(\d{2})$/i)
  if (!m) return null
  const day = DAYS.findIndex((d) => d.toLowerCase() === m[1].toLowerCase())
  return day < 0 ? null : { day, minutes: +m[2] * 60 + +m[3] }
}

const tag: Record<Exclude<Status, "later">, { label: string; className: string }> = {
  now: { label: "On now", className: "bg-brand/15 text-brand-foreground" },
  next: { label: "Next", className: "bg-success/15 text-success" },
  done: { label: "Done", className: "text-muted-foreground" },
}

function Tag({ status }: { status: Status }) {
  if (status === "later") return null
  const t = tag[status]
  return (
    <span
      className={cn(
        "rounded-(--radius-tag) px-2.5 py-1 font-heading text-xs font-bold tracking-[0.06em] whitespace-nowrap uppercase",
        t.className
      )}
    >
      {t.label}
    </span>
  )
}

function BookLink({ s }: { s: Session }) {
  return (
    <Link
      href={`/free-class/?class=${s.id}`}
      className="inline-flex min-h-11 w-fit items-center gap-1.5 font-heading text-[13px] font-bold tracking-[0.04em] whitespace-nowrap text-brand uppercase hover:text-brand-foreground"
    >
      Book this class <ArrowRightIcon className="size-3.5" aria-hidden="true" />
    </Link>
  )
}

function Row({ s, dayLabel }: { s: Session; dayLabel?: string }) {
  const done = s.status === "done"
  return (
    <motion.li
      layout
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={cn(
        "grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-start gap-x-4 border-t py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto]",
        s.status === "now" && "-mx-3 rounded-(--radius-button) border-t-transparent bg-brand/8 px-3"
      )}
    >
      <span className={cn("pt-0.5 font-heading text-lg font-semibold tracking-wide uppercase", done && "text-muted-foreground")}>
        {dayLabel && <span className="block text-xs text-muted-foreground">{dayLabel}</span>}
        {s.time}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={cn("text-lg font-semibold", done && "text-muted-foreground")}>{s.name}</span>
        <span className="text-sm text-muted-foreground">{s.level}</span>
        {s.status === "next" && <BookLink s={s} />}
      </span>
      <span className="pt-1">
        <Tag status={s.status} />
      </span>
    </motion.li>
  )
}

/**
 * Today's classes in gym time. The class on now sits on top, then the next one, then the rest,
 * with finished classes at the bottom. Rows slide into their new places as the day moves on.
 */
export function TodaySchedule() {
  const [now, setNow] = React.useState<{ day: number; minutes: number } | null>(null)

  React.useEffect(() => {
    const tick = () => setNow(readOverride() ?? gymNow())
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  const shell = "flex flex-col gap-2 rounded-(--radius-card) border bg-card p-6 sm:p-8"

  // Before the page knows the time (static HTML, first paint), hold the space.
  if (!now) return <div className={cn(shell, "min-h-72")} aria-hidden="true" />

  const { sessions, upcoming } = today(now)
  const laterDay = upcoming && upcoming.dayOffset > 0
  const dayLabel = laterDay ? (upcoming.dayOffset === 1 ? "Tomorrow" : DAYS[(now.day + upcoming.dayOffset) % 7]) : undefined

  return (
    <section aria-labelledby="today-heading" className={shell}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
        <h2 id="today-heading" className="text-2xl font-bold">
          Today <span className="text-muted-foreground">·</span> {DAYS[now.day]}
        </h2>
        {upcoming && (
          <p className="font-heading text-sm font-bold tracking-[0.04em] text-success uppercase">
            Next up: {upcoming.name} {dayLabel ? `${dayLabel.toLowerCase()} at` : "at"} {clock(upcoming.start)}
          </p>
        )}
      </div>

      {sessions.length === 0 && <p className="border-t py-4 text-muted-foreground">No classes today.</p>}

      <LayoutGroup>
        <ul>
          {sessions.map((s) => (
            <Row key={s.id} s={s} />
          ))}
        </ul>
      </LayoutGroup>

      {laterDay && (
        <div className="mt-2 flex flex-col">
          <p className="font-heading text-sm font-bold tracking-[0.04em] text-muted-foreground uppercase">Next class</p>
          <ul>
            <Row s={upcoming} dayLabel={dayLabel} />
          </ul>
        </div>
      )}
    </section>
  )
}
