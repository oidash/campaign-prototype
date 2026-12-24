import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUpRightIcon, ChevronDownIcon } from "@/components/icons"

import { CFG, fmt } from "@/lib/data"
import { cap, good, plans, pro, useStore } from "@/lib/store"

const TICKS = 40
const SENT = "#b4b4bd"
const PLAN = "#688dff"
const ALERT = "#ba3538"

/** How many emails are left today: Context Meter from reactbits.dev (MIT + Commons Clause) with the numbers and words of the product.
    The panel opens over the page. With `up` it grows upwards, and the button stays where it was. */
export function LimitMeter({ up }: { up?: boolean }) {
  const S = useStore()
  const [open, setOpen] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const reduce = useReducedMotion()
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, duration: 0.36, bounce: 0 }
  React.useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])

  const max = S.once ? CFG.google : cap()
  const sent = S.sent && S.when === "now" ? Math.min(S.sent, max) : 0
  const left = max - sent
  // A scheduled campaign takes nothing from today, Autopilot takes only its daily part.
  const plan = S.sent || S.when === "sched" ? 0 : S.when === "auto" ? Math.min(S.perDay, good().length) : good().length
  const over = plan > left
  const rows = [
    { label: "Sent today", n: sent, color: SENT },
    { label: "This campaign", n: plan, color: PLAN },
  ]
  return (
    <div
      ref={root}
      id="limit"
      className="relative h-10 w-[104px] shrink-0 sm:w-[146px]"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return
        setOpen(false)
        button.current?.focus({ preventScroll: true })
      }}
    >
      <motion.div
        initial={false}
        animate={{ width: open ? 304 : "100%", borderRadius: open ? 20 : 11 }}
        transition={spring}
        className={`gray absolute right-0 flex min-w-full overflow-hidden bg-[#f5f5f6] tabular-nums ${open ? "z-30 shadow-[var(--menu-shadow)]" : "shadow-[var(--shadow-control)]"} ${up ? "bottom-0 flex-col-reverse" : "top-0 flex-col"}`}
      >
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`Daily sending limit, ${fmt(left)} left of ${fmt(max)}`}
          className="flex w-full shrink-0 cursor-pointer items-center gap-2 rounded-[inherit] px-2 text-left outline-none focus-visible:ring-1 focus-visible:ring-[var(--select)] focus-visible:ring-inset sm:gap-2.5"
          onClick={() => setOpen(!open)}
        >
          <motion.span aria-hidden initial={false} animate={{ width: open ? 44 : 24, height: open ? 44 : 24, marginBlock: 8 }} transition={spring} className="shrink-0">
            <svg viewBox="0 0 80 80" width="100%" height="100%">
              {Array.from({ length: TICKS }, (_, i) => {
                const at = ((i + 0.5) / TICKS) * max
                const color = at < sent ? SENT : at < sent + plan ? (over ? ALERT : PLAN) : "rgb(24 24 27 / 0.16)"
                return <line key={i} x1="40" x2="40" y1="3" y2={open ? 13 : 17} stroke={color} strokeWidth={3.6} strokeLinecap="round" transform={`rotate(${(360 * i) / TICKS} 40 40)`} />
              })}
            </svg>
          </motion.span>
          <span className="min-w-0 flex-1 text-[13px] font-medium tracking-[-0.02em] whitespace-nowrap">
            {open ? (
              <>
                <span className="block truncate text-sm">{over ? "Over your daily limit" : "Daily sending limit"}</span>
                <span className="block font-normal text-muted-foreground">
                  {fmt(left)} left of {fmt(max)}
                </span>
              </>
            ) : (
              <>
                {fmt(left)} left<span className="max-sm:hidden"> today</span>
              </>
            )}
          </span>
          <motion.span initial={false} animate={{ rotate: open === !!up ? 0 : 180 }} transition={spring} className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5">
            <ChevronDownIcon />
          </motion.span>
        </button>
        <motion.div id={id} inert={!open} initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={spring} className="overflow-hidden">
          <div className={`grid w-[304px] gap-1.5 px-1.5 text-[13px] ${up ? "pt-1.5" : "pb-1.5"}`}>
            <div className="well rounded-[14px]! p-1.5">
              {rows.map((r) => (
                <div key={r.label} className="flex h-9 items-center gap-2.5 px-2.5">
                  <span aria-hidden className="size-[9px] shrink-0 rounded-[3px]" style={{ background: r.color }} />
                  <span className="flex-1">{r.label}</span>
                  <span aria-hidden className="h-[5px] w-1/4 overflow-hidden rounded-full bg-[rgb(24_24_27/0.14)]">
                    <motion.span initial={false} animate={{ width: open ? `${Math.min(100, (r.n / max) * 100)}%` : "0%" }} transition={spring} className="block h-full rounded-full" style={{ background: r.color }} />
                  </span>
                  <span className="min-w-9 text-right font-medium">{fmt(r.n)}</span>
                </div>
              ))}
              <p className={"px-2.5 pt-1.5 pb-1.5 text-[12px] leading-4 " + (over ? "text-destructive" : "text-muted-foreground")}>
                {over ? `This list has ${fmt(plan)} recipients, and ${fmt(left)} can go out today.` : "The limit resets 24 hours after your first email."}
              </p>
            </div>
            {!pro() && (
              <button type="button" data-t="upgrade" onClick={() => plans("limit")} className="well flex cursor-pointer items-center gap-3 rounded-[14px]! px-4 py-2.5 text-left outline-none transition-colors hover:bg-[#fafafb] focus-visible:ring-1 focus-visible:ring-[var(--select)]">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">Upgrade for a higher daily limit</span>
                  <span className="block text-[12px] text-muted-foreground">{S.plan === "Free" ? "Personal 250, Professional up to 1,500" : "Professional up to 1,500"}</span>
                </span>
                <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" />
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
