import type { Metadata } from "next"
import Image from "next/image"
import { ChevronDownIcon } from "lucide-react"

import { coaches, philosophy, site } from "@/lib/site"
import { cn } from "@/lib/utils"
import { PageHero, SectionHeading } from "@/components/site/page-hero"
import { CallToAction } from "@/components/site/call-to-action"
import BlurFadeIn from "@/components/site/fade-in"

export const metadata: Metadata = {
  title: "About Our Kickboxing Coaches",
  description:
    "Meet head coach Cody Brewer and the coaches at Red Horse Combat Sports, an ego-free kickboxing gym in Oklahoma City. Your first class is free.",
  alternates: { canonical: "/about/" },
}

type Coach = (typeof coaches)[number]

/** Headshot, or the coach's initials until a photo is added in lib/site.ts. */
function Headshot({ coach, className }: { coach: Coach; className?: string }) {
  const initials = coach.name
    .split(" ")
    .map((w) => w[0])
    .join("")
  return (
    <div className={cn("relative aspect-[4/5] overflow-hidden rounded-(--radius-card) border bg-card", className)}>
      {coach.photo ? (
        <Image src={coach.photo} alt={`${coach.name}, ${coach.role.toLowerCase()} at Red Horse Combat Sports`} fill className="object-cover" sizes="(min-width: 640px) 384px, 90vw" />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-full items-center justify-center bg-linear-to-br from-secondary to-background font-heading text-6xl font-extrabold text-brand"
        >
          {initials}
        </div>
      )}
    </div>
  )
}

function CoachName({ coach, as: Tag }: { coach: Coach; as: "h2" | "h3" }) {
  return (
    <div className="flex flex-col gap-2">
      <Tag className="font-heading text-4xl leading-none font-bold uppercase sm:text-5xl">{coach.name}</Tag>
      <p className="font-heading text-sm font-bold tracking-[0.04em] text-brand uppercase">{coach.role}</p>
    </div>
  )
}

/** Collapsible bio. Uses <details> so the text stays in the page for search engines. Hidden until a bio exists. */
function Bio({ coach }: { coach: Coach }) {
  if (!coach.bio?.length) return null
  return (
    <details className="group w-full border-y text-left">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-heading text-lg font-bold tracking-[0.04em] uppercase transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
        Bio
        <ChevronDownIcon className="size-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="flex flex-col gap-4 pb-6">
        {coach.bio.map((p) => (
          <p key={p.slice(0, 24)} className="text-lg text-muted-foreground">
            {p}
          </p>
        ))}
      </div>
    </details>
  )
}

export default function AboutPage() {
  const [head, ...students] = coaches
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: head.name,
    jobTitle: head.role,
    worksFor: { "@type": "SportsActivityLocation", name: site.name, url: site.url },
  }

  return (
    <>
      <PageHero
        title="About Red Horse"
        subtitle="An ego-free striking gym in Oklahoma City, founded by a martial artist who has been on the mats since 1991. Anyone willing to put in the work belongs here."
      />

      <section className="mx-auto flex max-w-6xl flex-col gap-24 px-4 py-24">
        {/* Head coach, centered on top */}
        <BlurFadeIn className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
          <Headshot coach={head} className="w-full max-w-sm" />
          <CoachName coach={head} as="h2" />
          <Bio coach={head} />
        </BlurFadeIn>

        {/* Student coaches, side by side */}
        <BlurFadeIn className="grid gap-16 sm:grid-cols-2 sm:gap-10 lg:gap-16">
          {students.map((c) => (
            <div key={c.name} className="flex flex-col items-center gap-6 text-center">
              <Headshot coach={c} className="w-full max-w-xs" />
              <CoachName coach={c} as="h3" />
              <Bio coach={c} />
            </div>
          ))}
        </BlurFadeIn>

        {/* Philosophy */}
        <BlurFadeIn className="flex flex-col gap-10">
          <SectionHeading
            title="How we coach"
            description="Kids, first-time beginners and professional fighters all train under the same four ideas."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {philosophy.map((p) => (
              <div key={p.title} className="flex flex-col gap-2 rounded-(--radius-card) border bg-card p-6">
                <h3 className="font-heading text-xl font-bold text-brand uppercase">{p.title}</h3>
                <p className="text-muted-foreground">{p.description}</p>
              </div>
            ))}
          </div>
        </BlurFadeIn>
      </section>

      <CallToAction />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    </>
  )
}
