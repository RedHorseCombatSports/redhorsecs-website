import type { Metadata } from "next"
import Image from "next/image"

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
    <div className={cn("relative aspect-square overflow-hidden rounded-(--radius-card) border bg-card", className)}>
      {coach.photo ? (
        <Image src={coach.photo} alt={`${coach.name}, ${coach.role.toLowerCase()} at Red Horse Combat Sports`} fill className="object-cover" sizes="(min-width: 1024px) 400px, 90vw" />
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
        {/* Head coach */}
        <BlurFadeIn className="grid items-start gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
          <div className="flex flex-col gap-4 lg:sticky lg:top-24">
            <Headshot coach={head} className="max-w-md" />
          </div>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="font-heading text-sm font-bold tracking-[0.04em] text-brand uppercase">{head.role}</p>
              <h2 className="text-4xl leading-none font-bold sm:text-5xl">{head.name}</h2>
            </div>
            {head.bio?.map((p) => (
              <p key={p.slice(0, 24)} className="max-w-[68ch] text-lg text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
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

        {/* Student coaches */}
        <BlurFadeIn className="flex flex-col gap-10">
          <SectionHeading
            title="Student coaches"
            description="Red Horse members who help coach classes alongside Cody."
          />
          <ul className="flex flex-col gap-12">
            {students.map((c) => (
              <li key={c.name} className="grid items-start gap-6 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-10">
                <Headshot coach={c} className="max-w-xs" />
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-heading text-3xl font-bold uppercase">{c.name}</h3>
                    <p className="font-heading text-sm font-bold tracking-[0.04em] text-brand uppercase">{c.role}</p>
                  </div>
                  {c.bio?.map((p) => (
                    <p key={p.slice(0, 24)} className="max-w-[68ch] text-lg text-muted-foreground">
                      {p}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </BlurFadeIn>
      </section>

      <CallToAction />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    </>
  )
}
