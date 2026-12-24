import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ChevronDownIcon, MailIcon, MinusIcon, PlusIcon, RepeatIcon, CreditCardIcon, ListChecksIcon, UserPlusIcon } from "@/components/icons"

import { Choice } from "@/components/common"
import { MetalTag } from "@/components/metal"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { FEATURES } from "@/lib/features"
import { COMPARE, PLANS, QUESTIONS, type Line, type PlanInfo } from "@/lib/plans"
import { W, backFromPlans, buyPlan, has, setSeats, useStore, type Plan } from "@/lib/store"

/* The structure of uiarc.dev/pricing in the look of this site: plans in one frame, slim rows, the team, the comparison, questions. */

type Period = "year" | "month"
const usd = (n: number) => "$" + n.toLocaleString("en-US", Math.round(n * 100) % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined)
/** The price of a month. For a year it is rounded down to a cent, as in the product: $59.90 is $4.99 a month. */
const monthly = (p: PlanInfo, period: Period) => (period === "year" ? Math.floor((p.price.year / 12) * 100 + 1e-6) / 100 : p.price.month)
const saving = (p: PlanInfo) => p.price.month * 12 - p.price.year
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })
const Points = ({ lines, focus }: { lines: Line[]; focus?: string }) => (
  <ul className="grid gap-1 text-sm">
    {lines.map(({ icon: Icon, text, key, note }) => {
      const on = !!focus && key === focus
      return (
        <li key={text} data-focus={on || undefined} className={`-mx-2.5 flex items-start gap-3 rounded-[10px] px-2.5 py-1.5 ${on ? "plan-focus font-medium" : ""}`}>
          <Icon className="mt-px size-[18px] shrink-0 text-(--plan)" />
          <span className="min-w-0 flex-1">
            {text}
            {note && <span className="block text-[12px] leading-4 font-normal text-muted-foreground">{note}</span>}
          </span>
          {on && <CheckIcon className="mt-0.5 size-4 shrink-0 text-(--plan)" />}
        </li>
      )
    })}
  </ul>
)

/** The button of a plan. The plan the person has, and smaller ones, cannot be bought. */
function Get({ plan, period, main, short, ...props }: { plan: Plan; period: Period; main: boolean; short?: boolean } & Omit<React.ComponentProps<typeof Button>, "children">) {
  const S = useStore()
  const mine = S.plan === plan
  return (
    <Button variant={main ? "default" : "outline"} disabled={has(plan)} onClick={() => buyPlan(plan, period)} {...props}>
      {mine ? "Your plan" : has(plan) ? "Included" : short ? `Get ${plan === "Professional" ? "Pro" : plan}` : `Get ${plan}`}
    </Button>
  )
}

/** The name, what a year saves, one price, and up to four reasons to pay. */
function Card({ p, period, best }: { p: PlanInfo; period: Period; best: Plan }) {
  useStore()
  const top = p.name === best
  const before = PLANS[PLANS.indexOf(p) - 1]
  // What the person came for stands first.
  const came = [...p.lines, ...(p.more || [])].find((l) => !!W.focus && l.key === W.focus)
  const lines = came ? [came, ...p.lines.filter((l) => l !== came)].slice(0, 4) : p.lines
  return (
    <section aria-label={p.name} data-plan={p.name} className={`well flex flex-col p-6 ${top ? "plan-best max-lg:order-first" : ""}`}>
      <h2 className="text-[22px] leading-7 font-medium tracking-[-0.035em]">{p.name}</h2>
      <p className="mt-4 flex items-baseline gap-2">
        <strong className="text-[46px] leading-none font-medium tracking-[-0.055em] tabular-nums">{usd(monthly(p, period))}</strong>
        <span className="text-sm text-muted-foreground">{p.price.month ? "a month" : "forever"}</span>
      </p>
      <div className="mt-4 min-h-12 text-[13px] max-lg:min-h-0">
        {!p.price.month ? (
          <>
            <p className="text-[15px] font-medium tracking-[-0.02em] text-[var(--success-text)]">AI email writing included</p>
            <p className="mt-0.5 text-muted-foreground">Write, fix and improve in a click</p>
          </>
        ) : period === "year" ? (
            <>
              <p data-save className="text-[15px] font-medium tracking-[-0.02em] text-[var(--success-text)]">Save {usd(saving(p))} a year</p>
              <p className="mt-0.5 text-muted-foreground">{usd(p.price.year)} billed yearly</p>
            </>
          ) : (
            <p data-save className="text-[15px] font-medium tracking-[-0.02em] text-[var(--success-text)]">Save {usd(saving(p))} with yearly</p>
        )}
      </div>
      <div className="mt-4 mb-4 border-t" />
      <div className="mb-6 flex-1">
        <p className="mb-2 min-h-5 text-[13px] text-muted-foreground max-lg:empty:hidden">{before && `Everything in ${before.name}, plus`}</p>
        <Points lines={lines} focus={W.focus} />
      </div>
      <Get plan={p.name} period={period} main={top} size="lg" className="w-full" />
    </section>
  )
}

const ORBS = ["#6f9bea,#e9d9c4", "#9fd08a,#8fe0d2", "#d76fa4,#8fd3e6", "#a06fe0,#b9d4f5", "#4257cf,#8fd0f0", "#6fb4c0,#e3a4e6", "#52b592,#9fe6cf", "#e59a78,#b6eada", "#3f62c4,#a9e0d6", "#6a5fd0,#7cc6ea"]
const Orb = ({ i, className = "size-11" }: { i: number; className?: string }) => {
  const [a, b] = ORBS[i % ORBS.length].split(",")
  return <span aria-hidden className={`block shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(24_24_27/0.18),inset_0_2px_6px_rgb(255_255_255/0.7)] ${className}`} style={{ background: `radial-gradient(circle at 30% 24%, rgb(255 255 255 / 0.85), transparent 34%), radial-gradient(circle at 68% 82%, ${b}, transparent 58%), ${a}` }} />
}
const Slim = ({ icon, title, note, onClick }: { icon: React.ReactNode; title: string; note: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-[18px] bg-white px-5 py-2.5 text-left text-sm shadow-[var(--shadow-frame)] outline-none transition-colors hover:bg-[#fafafb] focus-visible:ring-1 focus-visible:ring-[var(--select)]">
    {icon}
    <span className="min-w-0 flex-1">
      <span className="mr-2 font-medium">{title}</span>
      <span className="text-muted-foreground">{note}</span>
    </span>
    <ArrowRightIcon className="size-4 shrink-0 text-(--plan)" />
  </button>
)

/** The app of the product takes up to 100 people in one subscription, together with its owner. */
const MAX_SEATS = 99
/** As in the product: seats stand on top of the person's own plan, cost the same and have the same plan and period.
    Without a subscription the own plan is a part of the purchase, with one only the seats are paid. */
function Team({ period: chosen, setPeriod }: { period: Period; setPeriod: (p: Period) => void }) {
  const S = useStore()
  const paid = S.plan !== "Free"
  const [name, setName] = React.useState<string>("Professional")
  const [seats, setSeatsTo] = React.useState(S.seats || 4)
  /** What is in the field while the person types. */
  const [typed, setTyped] = React.useState<string | null>(null)
  const [over, setOver] = React.useState(false)
  const period = paid ? S.period : chosen
  const p = PLANS.find((x) => x.name === (paid ? S.plan : name))!
  const one = period === "year" ? p.price.year : p.price.month
  const every = period === "year" ? "a year" : "a month"
  const people = seats + 1
  const row = "flex items-center justify-between gap-3"
  const sub = "block text-[13px] text-muted-foreground"
  return (
    <section id="team" aria-label="Team" className="scroll-mt-4">
      <h2 className="title text-[34px]!">For your team</h2>
      <p className="mt-2 mb-5 text-muted-foreground">{paid ? "Add a seat for each colleague. Your own plan is already paid." : "Your own plan and a seat for each colleague, in one subscription."}</p>
      <div className="frame grid gap-1.5 lg:grid-cols-[1.05fr_1fr]">
        <div className="well flex flex-col gap-5 p-6">
          {!paid && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Choice label="Plan for everyone" value={name} onChange={setName} items={["Personal", "Professional"]} />
              <Choice label="Team billing period" value={period} onChange={(v) => setPeriod(v as Period)} items={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} />
            </div>
          )}
          <div id="team-sum" className="grid gap-4 text-sm">
            <div className={row}>
              <span>
                <span className="font-medium">Your own plan</span>
                <span className={sub}>{p.name}</span>
              </span>
              <span className={paid ? "text-muted-foreground" : "font-medium tabular-nums"}>{paid ? "Already paid" : usd(one)}</span>
            </div>
            <div className={`${row} border-t pt-4 max-sm:flex-wrap`}>
              <span className="min-w-0 flex-1">
                <span className="font-medium">Team seats</span>
                <span className={sub}>{usd(one)} each</span>
              </span>
              <div role="group" aria-label="Number of team seats" className="flex items-center gap-1">
                <Button variant="outline" size="icon-sm" aria-label="One seat less" disabled={seats <= 1} onClick={() => (setSeatsTo(seats - 1), setOver(false))}><MinusIcon /></Button>
                {/* Any number can be typed, so nobody has to press the plus fifty times. */}
                <input
                  id="seats"
                  inputMode="numeric"
                  aria-label="Team seats"
                  aria-describedby="seats-max"
                  className="h-8 w-12 rounded-[9px] bg-(--field) text-center font-medium tabular-nums shadow-[var(--shadow-control)] outline-none focus:shadow-[0_0_0_1px_var(--select)] max-sm:text-base"
                  value={typed ?? seats}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, 4)
                    setTyped(v)
                    setOver(+v > MAX_SEATS)
                    if (+v) setSeatsTo(Math.min(+v, MAX_SEATS))
                  }}
                  onBlur={() => setTyped(null)}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                />
                <Button variant="outline" size="icon-sm" aria-label="One more seat" disabled={seats >= MAX_SEATS} onClick={() => setSeatsTo(seats + 1)}><PlusIcon /></Button>
              </div>
              <span className="min-w-20 text-right font-medium tabular-nums">{usd(seats * one)}</span>
            </div>
            <p id="seats-max" role="status" className={`-mt-2 text-[13px] ${over ? "text-destructive" : "text-muted-foreground"}`}>
              {over || seats === MAX_SEATS ? <>One subscription covers up to {MAX_SEATS + 1} people. For a bigger team, write to contact@merge.email.</> : `Up to ${MAX_SEATS} team seats.`}
            </p>
            <div className={`${row} items-end! border-t pt-4`}>
              <span>
                <span className="font-medium">{paid ? "Seats in total" : `Total for ${people} people`}</span>
                {period === "year" && <span className="block text-[13px] font-medium text-[var(--success-text)]">Save {usd(saving(p) * (paid ? seats : people))} a year</span>}
                {period === "month" && !paid && <span className="block text-[13px] font-medium text-[var(--success-text)]">Save {usd(saving(p) * people)} with yearly</span>}
              </span>
              <span className="text-right">
                <strong className="text-[34px] leading-none font-medium tracking-[-0.05em] tabular-nums">{usd((paid ? seats : people) * one)}</strong> <span className="text-[13px] whitespace-nowrap text-muted-foreground max-sm:mt-1 max-sm:block">{every}</span>
              </span>
            </div>
          </div>
          <div className="mt-auto grid gap-2.5">
            {paid ? (
              <>
                <Button size="lg" className="w-full" disabled={seats === S.seats} onClick={() => setSeats(seats)}>
                  {seats === S.seats ? `You have ${seats} team ${seats === 1 ? "seat" : "seats"}` : seats > S.seats ? `Add ${seats - S.seats} team ${seats - S.seats === 1 ? "seat" : "seats"}` : "Update seats"}
                </Button>
                <p className="text-center text-[13px] text-muted-foreground">Today you pay only for the rest of the current billing period.</p>
              </>
            ) : (
              <Button size="lg" className="w-full" onClick={() => buyPlan(p.name, period, seats)}>
                Get {p.name} for {people} people
              </Button>
            )}
          </div>
        </div>
        <div className="grid content-center gap-6 p-4 sm:p-7">
          <div className="well grid gap-4 p-5">
            <h3 className="flex items-center justify-between gap-2 text-sm font-medium">
              Who gets {p.name} <span className="font-normal text-muted-foreground tabular-nums">You and {seats} {seats === 1 ? "colleague" : "colleagues"}</span>
            </h3>
            <div className="grid grid-cols-5 justify-items-center gap-y-4">
              {Array.from({ length: 10 }, (_, i) =>
                i === 9 && people > 10 ? (
                  <span key={i} className="grid size-11 place-items-center rounded-full bg-[#f5f5f6] text-[13px] tabular-nums">+{people - 9}</span>
                ) : i < people ? (
                  <span key={i} className="relative">
                    <Orb i={i} />
                    {!i && <span className="absolute inset-x-0 -bottom-1.5 mx-auto w-fit rounded-full bg-white px-1.5 text-[11px] leading-4 font-medium text-(--plan) shadow-[var(--shadow-control)]">You</span>}
                  </span>
                ) : (
                  <span key={i} aria-hidden className="size-11 rounded-full border border-dashed border-track-strong" />
                )
              )}
            </div>
          </div>
          <div className="px-1">
            <h3 className="mb-2 text-[17px] font-medium tracking-[-0.025em]">How it works</h3>
            <Points
              lines={[
                { icon: CreditCardIcon, text: "You pay one bill for everyone" },
                { icon: UserPlusIcon, text: "You give seats by email, any domain" },
                { icon: MailIcon, text: "Each person sends from their own Google account" },
                { icon: RepeatIcon, text: "Someone leaves, their seat goes to the next person" },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Names and buttons on the gray, every feature on its own white line. */
function Compare({ period, best }: { period: Period; best: Plan }) {
  useStore()
  const cols = "grid grid-cols-3 gap-x-2 md:grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,1fr))]"
  return (
    <section id="compare" aria-label="Compare plans" className="scroll-mt-4">
      <h2 className="title text-[34px]!">Compare plans</h2>
      <p className="mt-2 mb-5 text-muted-foreground">Everything each plan has, line by line.</p>
      <div className="frame px-1.5! pt-0! sm:px-3!">
        <div className={`${cols} sticky top-0 z-10 rounded-t-[22px] bg-[#f5f5f6] px-2.5 pt-5 pb-3 sm:px-4`}>
          <span className="max-md:hidden" />
          {PLANS.map((p) => (
            <div key={p.name} className="grid content-start justify-items-start gap-1.5">
              <span className={`text-[13px] ${p.name === best ? "font-medium" : "text-muted-foreground"}`}>{p.name}</span>
              <span className="text-[17px] leading-none font-medium tracking-[-0.03em] tabular-nums">
                {usd(monthly(p, period))} <span className="text-[13px] font-normal tracking-normal text-muted-foreground max-sm:hidden">{p.price.month ? "a month" : "forever"}</span>
              </span>
              <Get plan={p.name} period={period} main={p.name === best} short size="sm" className="mt-1.5" />
            </div>
          ))}
        </div>
        {COMPARE.map((g) => (
          <div key={g.title} role="table" aria-label={g.title}>
            <h3 className="px-2.5 pt-3.5 pb-1.5 text-[13px] text-muted-foreground sm:px-4">{g.title}</h3>
            <div className="grid gap-0.5">
              {g.rows.map(({ icon: Icon, text, key, cells, note }) => {
                const on = !!W.focus && key === W.focus
                return (
                  <div key={text} role="row" data-focus={on || undefined} className={`${cols} min-h-11 items-center gap-y-1.5 rounded-[12px] bg-white px-2.5 py-2 text-sm sm:px-4 ${on ? "plan-focus" : ""}`}>
                    <span role="rowheader" className="flex items-start gap-3 max-md:col-span-3">
                      <Icon className="mt-px size-[18px] shrink-0 text-muted-foreground" />
                      <span className={on ? "font-medium" : ""}>
                        {text}
                        {note && <span className="block text-[12px] leading-4 text-muted-foreground">{note}</span>}
                      </span>
                    </span>
                    {cells.map((c, i) => (
                      <span key={i} role="cell" className={`tabular-nums ${PLANS[i].name === best ? "font-medium" : "text-muted-foreground"}`}>
                        {c === true ? <CheckIcon aria-label="Yes" className="size-[18px]" /> : c || <MinusIcon aria-label="No" className="size-3.5 opacity-50" />}
                      </span>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Pricing() {
  useStore()
  const [period, setPeriod] = React.useState<Period>("year")
  const need = W.focus ? FEATURES[W.focus].plan : undefined
  const best: Plan = need && !has(need) ? need : "Professional"
  const line = need && PLANS.flatMap((p) => [...p.lines, ...(p.more || [])]).find((l) => l.key === W.focus)
  return (
    <div id="pricing" className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-16 pt-2 pb-16 max-sm:gap-12">
      <div className="grid gap-3">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground!" onClick={backFromPlans}>
            <ArrowLeftIcon /> Back to your campaign
          </Button>
        </div>
        <header className="mb-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="title">Choose your plan</h1>
            <p id="why" className="mt-2 text-muted-foreground">
              {line ? <><span className="font-medium text-foreground">{line.text}</span> {W.focus === "followups" || W.focus === "limit" ? "are" : "is"} included in the {need} plan.</> : "Start free. Take more when you need it."}
            </p>
          </div>
          <Choice
            label="Billing period"
            className="h-[46px] rounded-[14px]! p-1! [&_button]:h-[38px] [&_button]:rounded-[10px] [&_button]:px-3.5 [&_button]:text-sm [&_button>span:first-child]:rounded-[10px]"
            value={period}
            onChange={(v) => setPeriod(v as Period)}
            items={[
              { value: "month", label: "Monthly" },
              { value: "year", label: <span id="free-months" className="-mr-1.5 flex items-center gap-2.5">Yearly <MetalTag>2 months free</MetalTag></span> },
            ]}
          />
        </header>
        <div className="frame grid gap-1.5 lg:grid-cols-[1fr_1fr_1.2fr]">
          {PLANS.map((p) => (
            <Card key={p.name} p={p} period={period} best={best} />
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Slim icon={<ListChecksIcon className="size-5" />} title="All features" note="Compare the plans line by line" onClick={() => jump("compare")} />
          <Slim
            icon={
              <span className="flex">
                {[0, 1, 2, 3].map((i) => (
                  <Orb key={i} i={i} className="size-6 not-first:-ml-2" />
                ))}
              </span>
            }
            title="Team"
            note="Your plan and seats for colleagues"
            onClick={() => jump("team")}
          />
        </div>
      </div>
      <Compare period={period} best={best} />
      <Team period={period} setPeriod={setPeriod} />
      <section aria-label="Questions">
        <h2 className="title mb-5 text-[34px]!">Questions</h2>
        <div className="frame grid gap-0.5">
          {QUESTIONS.map(([q, a]) => (
            <Collapsible key={q} className="rounded-[14px] bg-white">
              <CollapsibleTrigger className="group flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-4 py-2 text-left text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-[var(--select)] focus-visible:ring-inset">
                {q} <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <p className="max-w-[44rem] px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
        <p className="px-3.5 pt-4 text-[13px] text-muted-foreground">Prototype: nothing is charged.</p>
      </section>
    </div>
  )
}
