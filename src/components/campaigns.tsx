import * as React from "react"
import { ArrowLeftIcon, ChevronRightIcon, FileClockIcon, MegaphoneIcon, PencilIcon } from "@/components/icons"

import { Choice } from "@/components/common"
import { Badge as Mark } from "@/components/deck"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { fmt, plural } from "@/lib/data"
import { NAME, S as store, W, type Past, go, good, openCampaign, sentOf, statusOf, text, togglePause, useStore } from "@/lib/store"

type Tab = "active" | "scheduled" | "completed"
/** The words of the product's own list. */
const EMPTY: Record<Tab, [string, string]> = {
  active: ["No active campaigns", "Campaigns that are sending or paused appear here."],
  scheduled: ["Nothing scheduled", "Campaigns set to send later appear here."],
  completed: ["No completed campaigns yet", "Campaigns that finished or were stopped appear here."],
}
const tabOf = (c: Past): Tab => (c.when !== "now" ? "scheduled" : sentOf(c) < c.total ? "active" : "completed")
const date = (at: number | string) => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
const cols = "sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1fr)_6rem_1rem]"

const word = (c: Past) => (tabOf(c) === "active" ? (c.paused ? "Paused" : "Sending") : tabOf(c) === "scheduled" ? (c.when === "auto" ? "Autopilot" : "Scheduled") : "Completed")
const starts = (c: Past) => (c.when === "auto" ? `Daily, ${c.starts}` : date(c.starts))
/** A campaign that is sending has a live dot, so it is seen at once. */
const Status = ({ c }: { c: Past }) => (
  <Badge variant="secondary">
    {word(c) === "Sending" && <span aria-hidden className="mr-1.5 inline-block size-1.5 rounded-full bg-[#2f9e63] align-middle motion-safe:animate-pulse" />}
    {word(c)}
  </Badge>
)
const Bar = ({ c }: { c: Past }) => (
  <span aria-hidden className="block h-[5px] w-full overflow-hidden rounded-full bg-[rgb(24_24_27/0.12)]">
    <span className="block h-full rounded-full bg-[#688dff] transition-[width] duration-700" style={{ width: `${(sentOf(c) / c.total) * 100}%` }} />
  </span>
)

/** One campaign: what the product shows in its details, the numbers first and then each recipient. */
function Details({ c }: { c: Past }) {
  const [all, setAll] = React.useState(false)
  const list = c.people.map((x, i) => ({ ...x, status: statusOf(c, i) }))
  const n = sentOf(c)
  const opened = list.filter((x) => x.status === "Opened" || x.status === "Clicked").length
  const clicked = list.filter((x) => x.status === "Clicked").length
  const rate = (x: number) => (n ? `${Math.round((x / n) * 100)}% of sent` : "Nothing sent yet")
  const tiles = [
    ["Sent", fmt(n), `of ${fmt(c.total)}`],
    ["Opened", c.opens ? fmt(opened) : "Off", c.opens ? rate(opened) : "Open tracking is off"],
    ["Clicked", c.clicks ? fmt(clicked) : "Off", c.clicks ? rate(clicked) : "Click tracking is off"],
    ["Unsubscribed", c.unsub ? "0" : "Off", c.unsub ? rate(0) : "No unsubscribe link"],
  ]
  return (
    <div id="campaign" className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-4 pt-2 pb-10">
      <Button variant="ghost" size="sm" className="-ml-2 justify-self-start text-muted-foreground" onClick={() => openCampaign(0)}>
        <ArrowLeftIcon /> Back to campaigns
      </Button>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="title min-w-0 break-words">{c.name}</h1>
          <Status c={c} />
        </div>
        {tabOf(c) === "active" && (
          <Button variant="outline" onClick={() => togglePause(c)}>
            {c.paused ? "Resume" : "Pause"}
          </Button>
        )}
      </header>
      <div className="frame">
        <dl className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {tiles.map(([name, value, note]) => (
            <div key={name} className="well px-4 py-3.5">
              <dt className="text-[13px] text-muted-foreground">{name}</dt>
              <dd className="mt-1 text-[26px] leading-8 font-medium tracking-tight tabular-nums">{value}</dd>
              <dd className="text-[13px] text-muted-foreground">{note}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-2 px-3 pt-3.5 pb-2.5">
          <Bar c={c} />
          <p className="flex flex-wrap justify-between gap-x-4 text-[13px] text-muted-foreground">
            <span>{c.when === "now" ? "Started" : "Starts"} {starts(c)}</span>
            <span>
              {c.src}
              {c.fus.length > 0 && `, ${plural(c.fus.length, "follow-up", "follow-ups")}`}
            </span>
          </p>
        </div>
      </div>
      <div className="frame">
        <h2 className="px-3 pt-2 pb-2.5 text-[15px] font-medium">Recipients</h2>
        <div className="well px-2 py-1">
          <ul>
            {(all ? list : list.slice(0, 10)).map((x) => (
              <li key={x.email} className="flex items-center justify-between gap-4 border-b px-3 py-2.5 last:border-b-0">
                <span className="min-w-0">
                  <span className="block truncate">{x.name || x.email}</span>
                  {x.name && <span className="block truncate text-[13px] text-muted-foreground">{x.email}</span>}
                </span>
                <span className={`shrink-0 text-[13px] ${x.status === "Opened" || x.status === "Clicked" ? "font-medium text-[#237a4b]" : "text-muted-foreground"}`}>{x.status}</span>
              </li>
            ))}
          </ul>
        </div>
        {list.length > 10 && (
          <Button variant="ghost" size="sm" className="mt-1.5 w-full" onClick={() => setAll(!all)}>
            {all ? "Show less" : `Show all ${fmt(list.length)}`}
          </Button>
        )}
      </div>
    </div>
  )
}

/** Campaigns that were sent, as in the product: three tabs, the first one that has something is open. */
export function Campaigns() {
  const S = useStore()
  const [, tick] = React.useReducer((x: number) => x + 1, 0)
  const [picked, setPicked] = React.useState<Tab | "">("")
  const of = (t: Tab) => S.past.filter((c) => tabOf(c) === t)
  const sending = of("active").length > 0
  // The list updates by itself while something is going out.
  React.useEffect(() => {
    if (!sending) return
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [sending])
  const tab = picked || (["active", "scheduled", "completed"] as const).find((t) => of(t).length) || "active"
  const rows = of(tab)
  const draft = !S.sent && (!!S.list || !!text("subject") || !!text("body"))
  const open = S.past.find((c) => c.id === W.open)
  if (open) return <Details key={open.id} c={open} />
  return (
    <div id="campaigns" className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-4 pt-2 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">Campaigns</h1>
        {!draft && (
          <Button size="lg" variant="outline" onClick={() => go("campaign")}>
            <PencilIcon /> New campaign
          </Button>
        )}
      </header>
      {draft && (
        <div className="frame">
          <div className="well flex items-center gap-3 p-3">
            <Mark><FileClockIcon /></Mark>
            <p className="min-w-0 flex-1">
              <span className="block truncate font-medium">{store.name !== NAME ? store.name : text("subject") || "Untitled campaign"}</span>
              <span className="block text-[13px] text-muted-foreground">Draft, {S.list ? plural(good().length, "recipient", "recipients") : "no recipients yet"}</span>
            </p>
            <Button variant="outline" size="sm" onClick={() => go("campaign")}>
              Continue
            </Button>
          </div>
        </div>
      )}
      <Choice label="Campaigns by status" value={tab} onChange={(t) => setPicked(t as Tab)} items={([["active", "Active"], ["scheduled", "Scheduled"], ["completed", "Completed"]] as const).map(([value, label]) => ({ value, label: of(value).length ? `${label} (${of(value).length})` : label }))} />
      <div className="frame">
        <div className="well px-2 py-1">
          {rows.length ? (
            <>
              <div aria-hidden className={`grid gap-4 border-b px-3 py-2.5 text-[13px] text-muted-foreground max-sm:hidden ${cols}`}>
                <span>Campaign</span>
                <span>Progress</span>
                <span>Starts</span>
                <span>Status</span>
                <span />
              </div>
              <ul>
                {rows.map((c) => {
                  const n = sentOf(c)
                  return (
                    <li key={c.id} className={`relative -mx-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-4 py-3.5 transition-colors last:border-b-0 hover:bg-[#f7f7f8] ${cols}`}>
                      <span className="min-w-0">
                        <button type="button" className="block max-w-full truncate text-left font-medium after:absolute after:inset-0 after:rounded-[12px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring" onClick={() => openCampaign(c.id)}>
                          {c.name}
                        </button>
                        <span className="block truncate text-[13px] text-muted-foreground">
                          {c.src}
                          {c.fus.length > 0 && `, ${plural(c.fus.length, "follow-up", "follow-ups")}`}
                        </span>
                      </span>
                      <span className="flex items-center gap-2.5 text-[13px] tabular-nums max-sm:order-2">
                        <span className="w-20 shrink-0"><Bar c={c} /></span>
                        {fmt(n)} / {fmt(c.total)}
                      </span>
                      <span className="text-[13px] text-muted-foreground max-sm:order-3 max-sm:text-right">{starts(c)}</span>
                      <span className="max-sm:order-1 max-sm:justify-self-end">
                        <Status c={c} />
                      </span>
                      <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground max-sm:hidden" />
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <div className="grid justify-items-center gap-1 px-4 py-12 text-center">
              <span className="mb-2"><Mark><MegaphoneIcon /></Mark></span>
              <p className="font-medium">{EMPTY[tab][0]}</p>
              <p className="text-[13px] text-muted-foreground">{EMPTY[tab][1]}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
