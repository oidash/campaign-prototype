import * as React from "react"
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon, CircleCheckIcon, SendIcon, TriangleAlertIcon } from "@/components/icons"

import { Branding, UnsubscribeLine } from "@/components/branding"
import { Choice, Html } from "@/components/common"
import { FileCard } from "@/components/files"
import { OfferCards } from "@/components/offer"
import { FeatureDialog } from "@/components/feature-dialog"
import { VerifyPlate } from "@/components/verify-plate"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item"
import { CFG, TEMPLATES, fmt, plural } from "@/lib/data"
import { attached, ownFiles, previewOf, sizeOf } from "@/lib/files"
import { S as store, W, allTemplates, bad, checks, el, fill, fillFollowUp, fixAddresses, gaps, good, needs, over, paras, pro, rich, send, set, setMail, text, today, useStore, view, win } from "@/lib/store"

export const sendLabel = () => (store.when === "sched" ? `Schedule ${fmt(good().length)} emails` : store.when === "auto" ? "Start Autopilot" : `Send to ${fmt(today())} ${today() === 1 ? "person" : "people"}`)

/* ---------- templates ---------- */
function Templates() {
  const S = useStore()
  const [filter, setFilter] = React.useState("All")
  const [pickd, setPick] = React.useState(0)
  const all = allTemplates()
  const shown = all.map((t, i) => ({ t, i })).filter(({ t }) => filter === "All" || t.task === filter)
  const i = shown.some((x) => x.i === pickd) ? pickd : shown[0].i
  const t = all[i]
  const main = W.tplFor < 0
  const use = () => {
    const to = W.tplFor
    win({ tpl: false })
    if (to >= 0) fillFollowUp(to, paras(t))
    else setMail(t.ps ? rich(t.subject) : t.subject, paras(t), "Template inserted")
  }
  const group = (title: string, mine: boolean) => {
    const l = shown.filter((x) => (x.t.task === "mine") === mine)
    return (
      l.length > 0 && (
        <div className="grid gap-1">
          <h3 className="px-2.5 text-xs font-medium text-muted-foreground">{title}</h3>
          {l.map((x) => (
            <Item key={x.i} size="xs" variant={x.i === i ? "muted" : "default"} aria-pressed={x.i === i} className="w-full cursor-pointer text-left hover:bg-(--menu-highlight)" render={<button type="button" onClick={() => setPick(x.i)} />}>
              <ItemContent>
                <ItemTitle>{x.t.name}</ItemTitle>
                <ItemDescription>{mine ? "Your template" : x.t.task}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </div>
      )
    )
  }
  return (
    <>
      <DialogHeader className="gap-3! pr-3.5! pl-1! [&>h2]:pl-2.5">
        <DialogTitle>Choose a template</DialogTitle>
        <DialogDescription className="sr-only">Your templates and ready-made ones</DialogDescription>
        <Choice label="Task" value={filter} onChange={setFilter} items={["All", { value: "mine", label: "My templates" }, ...new Set(TEMPLATES.map((x) => x.task).filter((x) => x !== "mine"))]} />
      </DialogHeader>
      <div className="grid min-h-0 flex-1 gap-1.5 max-md:grid-rows-[38%_1fr] md:grid-cols-[16rem_1fr]">
        <DialogBody className="grid content-start gap-4 overflow-y-auto p-1.5! pt-3!">
          {group("My templates", true)}
          {group("Ready-made", false)}
        </DialogBody>
        <DialogBody className="overflow-y-auto p-6!">
          {main && <Html className="mb-4 text-xl font-medium" html={t.ps ? rich(t.subject) : t.subject} />}
          <Html className="letter" html={paras(t)} />
        </DialogBody>
      </div>
      <DialogFooter className="items-center sm:justify-between">
        <span className="text-[13px] text-muted-foreground">{S.wrote && main ? "Replaces the current text. You can undo it" : "You can edit the text after"}</span>
        <Button onClick={use}>Use this template</Button>
      </DialogFooter>
    </>
  )
}
export function TemplatesDialog() {
  useStore()
  return (
    <Dialog open={W.tpl} onOpenChange={(tpl) => win({ tpl })}>
      <DialogContent className="flex h-[min(40rem,calc(100dvh-2rem))] flex-col sm:max-w-4xl">
        <Templates />
      </DialogContent>
    </Dialog>
  )
}

/* ---------- preview ---------- */
const STEP = 100
/** Every email in one list, as in the product. A row opens the email of this person. */
function AllEmails({ subject, open }: { subject: (i: number) => string; open: (i: number) => void }) {
  const S = useStore()
  const [only, setOnly] = React.useState(false)
  const [max, setMax] = React.useState(STEP)
  const g = good()
  const flat = (html: string) => Object.assign(document.createElement("div"), { innerHTML: html.replace(/<\/(p|li|h\d|div)>|<br>/g, " $&") }).textContent!.replace(/\s+/g, " ").trim()
  const key = g.map((c) => c.Email.trim()).join()
  const rows = [
    ...g.map((c, i) => {
      const empty = gaps(c)
      return { c, i, problem: empty.length ? `${empty.join(", ")} ${empty.length === 1 ? "is" : "are"} empty` : "" }
    }),
    ...bad().map((c) => ({ c, i: -1, problem: "Wrong address" })),
  ]
  const problems = rows.filter((r) => r.problem)
  const filter = only && problems.length > 0
  const shown = filter ? problems : rows
  const cols = "sm:grid-cols-[1.75rem_minmax(0,12rem)_minmax(0,1fr)_auto]"
  return (
    <>
      <VerifyPlate emails={g.map((c) => c.Email.trim())} />
      <div>
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 pb-2">
          <span className="text-[13px] text-muted-foreground">
            {plural(g.length, "email", "emails")}
            {problems.length > 0 && `, ${problems.length} with a problem`}
          </span>
          <Button size="sm" variant={filter ? "default" : "outline"} aria-pressed={filter} disabled={!problems.length} onClick={() => setOnly(!only)}>
            <TriangleAlertIcon /> Only with problems
          </Button>
        </div>
        <div aria-hidden className={`grid gap-3 border-b px-2 pb-2 text-[13px] text-muted-foreground max-sm:hidden ${cols}`}>
          <span>#</span>
          <span>To</span>
          <span>Subject and first line</span>
          <span>Check</span>
        </div>
        <ul id="all-emails">
          {shown.slice(0, max).map(({ c, i, problem }, k) => (
            <li key={k} className="border-b last:border-b-0">
              <button
                type="button"
                aria-label={i < 0 ? `Fix the address ${c.Email}` : `Open the email to ${c.Email}`}
                onClick={() => (i < 0 ? fixAddresses() : open(i))}
                className={`grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-[9px] px-2 py-2.5 text-left text-[13px] outline-none hover:bg-(--menu-highlight) focus-visible:ring-1 focus-visible:ring-[var(--select)] ${cols}`}
              >
                <span className="text-muted-foreground tabular-nums max-sm:hidden">{i < 0 ? "" : i + 1}</span>
                <span className="truncate font-medium">{c.Email || "No address"}</span>
                <span className="truncate text-muted-foreground max-sm:order-last max-sm:col-span-2">
                  {i >= 0 && (
                    <>
                      <span className="text-foreground">{flat(fill(subject(i), c))}</span> {flat(fill(el("body").innerHTML, c)).slice(0, 140)}
                    </>
                  )}
                </span>
                {problem ? <span className="text-[#8f5710]">{problem}</span> : S.verified === key ? <CircleCheckIcon aria-label="The address exists" className="size-4 justify-self-end text-[var(--success-text)]" /> : <span />}
              </button>
            </li>
          ))}
        </ul>
        {shown.length > max && (
          <Button size="sm" variant="secondary" className="mt-3" onClick={() => setMax(max + STEP)}>
            Show {Math.min(STEP, shown.length - max)} more
          </Button>
        )}
      </div>
    </>
  )
}
/** What is not finished yet, each with a button that fixes it. */
function Checks({ show }: { show: (index: number) => void }) {
  useStore()
  const list = checks(show)
  if (!list.length)
    return (
      <p id="checks" className="flex items-center gap-2 rounded-[11px] bg-(--ctl) px-3 py-2.5 text-[13px] font-medium">
        <CircleCheckIcon className="size-4 text-[var(--success-text)]" /> Everything looks good
      </p>
    )
  return (
    <section id="checks" className="rounded-[14px] bg-(--ctl) shadow-[var(--shadow-inset)]">
      <h3 className="flex items-center gap-2 px-3 pt-2.5 pb-2 text-[13px] font-medium">
        <TriangleAlertIcon className="size-4 text-[#a86a1a]" /> Worth fixing
        <span className="ml-auto text-muted-foreground tabular-nums">{list.length}</span>
      </h3>
      <ul>
        {list.map((c) => (
          <li key={c.id} className={`flex border-t px-3 text-[13px] leading-[18px] ${c.note ? "flex-col items-start gap-2 py-2.5" : "items-center justify-between gap-3 py-2"}`}>
            <span>
              <span className="block font-medium">{c.title}</span>
              {c.note && <span className="text-muted-foreground">{c.note}</span>}
            </span>
            <span className="flex shrink-0 gap-1.5">
              <Button size="sm" variant="outline" className="bg-white!" onClick={c.fix}>
                {c.label}
              </Button>
              {c.other && (
                <Button size="sm" variant="outline" className="bg-white!" onClick={c.other.fix}>
                  {c.other.label}
                </Button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
function PreviewBody() {
  const S = useStore()
  const [n, setN] = React.useState(0)
  const g = good()
  if (!g.length) return null
  const i = (n + g.length) % g.length
  const c = g[i]
  const files = attached()
  const own = ownFiles(S.map.Attachment && c[S.map.Attachment])
  const ab = S.ab && !!text("subjectB")
  const subjectOf = (k: number) => el(ab && k % 2 ? "subjectB" : "subject").innerHTML
  const open = (k: number) => {
    setN(k)
    win({ prevAll: false })
  }
  const facts = [
    ["Recipients", fmt(g.length)],
    ["When", S.when === "now" ? "Now" : S.when === "sched" ? S.date.replace("T", ", ") || "Choose a date" : `${S.perDay} a day`],
    ["Follow-ups", S.fus.length ? (pro() ? String(S.fus.length) : "Not sent on " + S.plan) : "None"],
    ["Attachments", [files.length && `${files.length} for everyone`, own.length && `${own.length} personal`].filter(Boolean).join(", ") || "None"],
    ["AI text", el("body").querySelector(".tag.ai") ? "For each person" : "No"],
  ]
  return (
    <>
      <DialogHeader className="flex-row! flex-wrap items-center gap-x-3! gap-y-2! pr-12!">
        <DialogTitle>Check before sending</DialogTitle>
        <Choice label="Preview layout" value={W.prevAll ? "all" : "one"} onChange={(v) => win({ prevAll: v === "all" })} items={[{ value: "one", label: "One email" }, { value: "all", label: `All emails (${fmt(g.length)})` }]} />
        <DialogDescription className="sr-only">Preview of every email</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 flex-1 gap-1.5 max-md:grid max-md:content-start max-md:overflow-y-auto max-md:rounded-[18px] md:grid md:grid-cols-[1fr_20rem]">
        <DialogBody className="grid content-start gap-4 md:overflow-y-auto md:p-6!">
          {W.prevAll ? <AllEmails subject={subjectOf} open={open} /> : <>
          <div className="flex items-center gap-2 text-sm">
            <Button variant="secondary" size="icon-sm" aria-label="Previous" onClick={() => setN(i - 1)}>
              <ChevronLeftIcon />
            </Button>
            Email {fmt(i + 1)} of {fmt(g.length)}
            <Button variant="secondary" size="icon-sm" aria-label="Next" onClick={() => setN(i + 1)}>
              <ChevronRightIcon />
            </Button>
          </div>
          <div id="letter">
            <Html className="text-xl font-medium" html={fill(subjectOf(i), c)} />
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              From Alex Morgan, to {c.Email}
              {ab && `, subject ${i % 2 ? "B" : "A"}`}
            </p>
            <Html className="letter" html={fill(el("body").innerHTML, c)} />
            {S.unsub && (
              <div className="mt-4">
                <UnsubscribeLine />
              </div>
            )}
            {S.sig && (
              <div className="mt-4">
                <Branding onRemove={() => needs("sig", () => set({ sig: false }))} />
              </div>
            )}
          </div>
          {files.length + own.length > 0 && (
            <div className="grid gap-2 border-t pt-4 sm:grid-cols-2">
              {files.map((f) => (
                <FileCard key={f.id} name={f.name} note={sizeOf(f.size)} image={previewOf(f)} />
              ))}
              {own.map((x, j) => (
                <FileCard key={j} name={/^https?:/i.test(x) ? `Google Drive file ${j + 1}` : x} note={`Only for ${view(c)["First name"] || c.Email}`} />
              ))}
            </div>
          )}
          {S.fus.map((f, j) => (
            <div key={f.id} className="rounded-[14px] bg-(--ctl) p-4 shadow-[var(--shadow-inset)]">
              <p className="mb-2 text-sm text-muted-foreground">
                Email {j + 2}, after {f.days} days, to people who {f.who}
              </p>
              <Html className="letter" html={fill(f.html, c) || "Empty"} />
              {S.unsub && (
                <div className="mt-3">
                  <UnsubscribeLine />
                </div>
              )}
            </div>
          ))}
          </>}
        </DialogBody>
        <DialogBody className={`grid content-start gap-4 md:overflow-y-auto ${W.prevAll ? "" : "max-md:order-first"}`}>
          <Checks show={open} />
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
            {facts.map(([k, v]) => (
              <React.Fragment key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right">{v}</dd>
              </React.Fragment>
            ))}
          </dl>
        </DialogBody>
      </div>
      {over() && !S.once && <OfferCards />}
      <DialogFooter className="pl-0! sm:justify-between">
        <Button variant="secondary" onClick={() => win({ prev: false })}>
          <ArrowLeftIcon /> Back to editing
        </Button>
        <Button data-t="go" onClick={send}>
          <SendIcon /> {over() && S.pay === "once" ? `Pay $${CFG.once} and send ${fmt(today())}` : over() && S.pay === "plan" ? "Get full access and send" : sendLabel()}
        </Button>
      </DialogFooter>
      <FeatureDialog host="prev" />
    </>
  )
}
export function PreviewDialog() {
  useStore()
  return (
    <Dialog open={W.prev && W.page === "campaign"} onOpenChange={(prev) => win({ prev })}>
      <DialogContent className="flex h-[min(48rem,calc(100dvh-2rem))] flex-col sm:max-w-5xl">
        <PreviewBody />
      </DialogContent>
    </Dialog>
  )
}
