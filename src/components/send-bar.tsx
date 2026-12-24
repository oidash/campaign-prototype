import * as React from "react"
import { BookmarkPlusIcon, CalendarClockIcon, CheckIcon, ChevronUpIcon, FileClockIcon, SendIcon, TimerIcon } from "@/components/icons"

import { Tier } from "@/components/common"
import { sendLabel } from "@/components/dialogs"
import { Badge, DeckList, DeckRow } from "@/components/deck"
import { LimitMeter } from "@/components/limit-meter"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/uistacks/input"
import { CFG, fmt } from "@/lib/data"
import { W, cap, good, missing, needs, over, saveDraft, saveTemplate, set, text, useStore, win } from "@/lib/store"

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
const day = (v: string) => (v ? new Date(v).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "")

const side = "inline-flex h-10 w-10 items-center justify-center rounded-r-[11px] outline-none focus-visible:ring-1 focus-visible:ring-[var(--select)] [&_svg]:size-4"

function Row({ Icon, title, note, tier, on, disabled, onClick }: { Icon: React.ElementType; title: string; note: string; tier?: string; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <DeckRow aria-pressed={on} disabled={disabled} onClick={onClick} note={note} label={on ? <CheckIcon className="size-4 text-brand" /> : undefined} badge={<Badge><Icon /></Badge>}>
      <span className="flex items-center gap-2">
        {title} {tier && <Tier>{tier}</Tier>}
      </span>
    </DeckRow>
  )
}

function When() {
  const S = useStore()
  const choose = (v: string) => {
    if (v === S.when) return
    if (v === "now") return set({ when: v })
    W.send = false
    needs(v === "sched" ? "schedule" : "autopilot", () => {
      if (v === "sched" && !S.date) {
        const d = new Date(Date.now() + 864e5)
        const z = (x: number) => String(x).padStart(2, "0")
        S.date = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T09:00`
      }
      set({ when: v })
      win({ send: true })
    })
  }
  const row = (v: string, Icon: React.ElementType, title: string, note: string, tier?: string) => <Row Icon={Icon} title={title} note={note} tier={tier} on={S.when === v} onClick={() => choose(v)} />
  return (
    <>
      {row("now", SendIcon, "Send now", "Right after you check the preview")}
      {row("sched", CalendarClockIcon, "Schedule", "Choose the date and time", "Personal")}
      {S.when === "sched" && (
        <div className="grid gap-1.5 pb-2 pl-12">
          <Input type="datetime-local" size="sm" aria-label="Date and time" value={S.date} onChange={(e) => set({ date: e.target.value })} />
          <span className="text-xs text-muted-foreground">Your time zone: {zone}</span>
        </div>
      )}
      {row("auto", TimerIcon, "Autopilot", "A few emails a day, safer for a new address", "Professional")}
      {S.when === "auto" && (
        <div className="flex flex-wrap items-center gap-2 pb-2 pl-12">
          <Input type="number" size="sm" min={1} max={CFG.google} aria-label="Emails per day" className="w-20!" defaultValue={S.perDay} onBlur={(e) => set({ perDay: Math.max(1, Math.min(CFG.google, +e.target.value || 50)) })} />
          emails a day
          <span className="flex items-center gap-2">
            <Input type="time" size="sm" aria-label="From" className="w-auto!" value={S.from} onChange={(e) => set({ from: e.target.value })} />
            to
            <Input type="time" size="sm" aria-label="To" className="w-auto!" value={S.to} onChange={(e) => set({ to: e.target.value })} />
          </span>
        </div>
      )}
    </>
  )
}

/** Always at the bottom: the only place where sending is set up. */
export function SendBar() {
  const S = useStore()
  const split = React.useRef<HTMLDivElement>(null)
  const save = React.useRef<HTMLDivElement>(null)
  const m = missing()
  const offer = over() && !S.once
  const status = m.length ? `Still needed: ${m.join(", ")}` : S.when === "sched" ? `Goes out ${day(S.date) || "when you choose a date"}` : S.when === "auto" ? `${S.perDay} emails a day, ${S.from} to ${S.to}` : offer ? `${cap()} of ${fmt(good().length)} go out today on ${S.plan}. Choose how to send in the preview` : "You will see a preview first"
  const hasText = !!text("body")
  return (
    <div id="bar" className="fade-up sticky bottom-0 z-20 -mx-4 bg-background px-4 pt-2 pb-4 sm:-mx-6 sm:px-6">
      <div className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:flex-nowrap">
        <div ref={split} className="flex shrink-0 gap-px">
          <Button size="lg" className="rounded-r-none!" data-t="send" disabled={m.length > 0} onClick={() => win({ prev: true, prevAll: false })}>
            <SendIcon /> {m.length ? "Send" : sendLabel()}
          </Button>
          <Popover open={W.send} onOpenChange={(send) => win({ send })}>
            <PopoverTrigger aria-label="When to send" title="When to send" className={`${side} bg-primary text-primary-foreground hover:bg-primary/86`}>
              <ChevronUpIcon />
            </PopoverTrigger>
            <PopoverContent anchor={split} side="top" align="start" sideOffset={12} className="w-84 max-w-[calc(100vw-2rem)] gap-0.5 p-[5px]">
              <DeckList><When /></DeckList>
            </PopoverContent>
          </Popover>
        </div>
        <span className={`text-[13px] text-muted-foreground max-sm:order-first sm:ml-1 ${W.limit === "bottom" ? "max-sm:w-[calc(100%-7.5rem)]" : "max-sm:w-full"}`}>{status}</span>
        <span className="ml-auto" />
        {/* On a phone the limit goes up to the line with the status. */}
        {W.limit === "bottom" && (
          <div className="max-sm:-order-1">
            <LimitMeter up />
          </div>
        )}
        <div ref={save} className="flex shrink-0 gap-px">
          <Button size="lg" variant="secondary" className="rounded-r-none!" data-t="save" aria-label="Save as draft" onClick={saveDraft}>
            <span>
              Save<span className="max-sm:hidden"> as draft</span>
            </span>
          </Button>
          <Popover open={W.save} onOpenChange={(open) => win({ save: open })}>
            <PopoverTrigger aria-label="How to save" title="How to save" className={`${side} bg-(--ctl) text-foreground shadow-[var(--shadow-control)] hover:bg-(--ctl-hover)`}>
              <ChevronUpIcon />
            </PopoverTrigger>
            <PopoverContent anchor={save} side="top" align="end" sideOffset={12} className="w-76 max-w-[calc(100vw-2rem)] gap-0.5 p-[5px]">
              <DeckList>
              <Row Icon={FileClockIcon} title="Save as draft" note="Finish and send this campaign later" onClick={() => (win({ save: false }), saveDraft())} />
              <Row Icon={BookmarkPlusIcon} title="Save as template" note={hasText ? "Use this email again in other campaigns" : "Write the email text first"} disabled={!hasText} onClick={() => (win({ save: false }), saveTemplate())} />
              </DeckList>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      </div>
    </div>
  )
}
