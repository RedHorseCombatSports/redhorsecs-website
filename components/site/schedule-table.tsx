import { classes } from "@/lib/site"

/** "Monday to Friday" for a run of days, otherwise the days joined. */
const dayLabel = (days: string[]) =>
  days.length > 2 ? `${days[0]} to ${days[days.length - 1]}` : days.join(" and ")

/**
 * The whole week at once, grouped by days (classes are already in time order in lib/site.ts).
 * A plain HTML table so search engines can read every class and time.
 */
export function ScheduleTable() {
  const groups = new Map<string, typeof classes>()
  for (const c of classes) {
    const key = dayLabel(c.days)
    groups.set(key, [...(groups.get(key) ?? []), c])
  }

  return (
    <div className="flex flex-col gap-8">
      {[...groups].map(([days, list]) => (
        <table key={days} className="w-full border-collapse text-left">
          <caption className="pb-2 text-left font-heading text-lg font-bold tracking-wide text-brand uppercase">
            {days}
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Class</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="w-[5.5rem] py-4 pr-4 align-top font-heading text-lg font-semibold tracking-wide whitespace-nowrap uppercase sm:w-28">
                  {c.time}
                </td>
                <td className="py-4 align-top">
                  <span className="block text-lg font-semibold">{c.name}</span>
                  <span className="block text-sm text-muted-foreground">{c.description}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}
