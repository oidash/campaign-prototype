import * as React from "react"
import { CalendarClockIcon, FileTextIcon, PlusIcon, SendIcon, SparklesIcon, TimerIcon, Trash2Icon } from "@/components/icons"

import { AppSidebar, Navbar } from "@/components/app-sidebar"
import { AiAssistant, RowsDialog } from "@/components/assistant"
import { AnimatedSidebarInset, AnimatedSidebarProvider } from "@/components/beui/animated-sidebar"
import { Campaigns } from "@/components/campaigns"
import { Branding, UnsubscribeLine } from "@/components/branding"
import { Editable, Pick, Tier } from "@/components/common"
import { PreviewDialog, TemplatesDialog } from "@/components/dialogs"
import { Badge } from "@/components/deck"
import { RecipientsField } from "@/components/recipients-field"
import { Hint } from "@/components/hint"
import { MetalPaint, MetalRing } from "@/components/metal"
import { DriveDialog, MailFiles } from "@/components/files"
import { Feedback } from "@/components/feedback"
import { FeatureDialog } from "@/components/feature-dialog"
import { Pricing } from "@/components/pricing"
import { RecipientsDialog } from "@/components/recipients-dialog"
import { SendBar } from "@/components/send-bar"
import { Tips } from "@/components/tips"
import { TemplateMenu, Toolbar } from "@/components/toolbar"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import { Switch } from "@/components/uistacks/switch"
import { TooltipProvider } from "@/components/ui/tooltip"
import { plural } from "@/lib/data"
import { attachBlobs } from "@/lib/files"
import { endHint, NAME, W, addFollowUp, bad, boot, dropFollowUp, fillFollowUp, firstLine, go, needs, reminder, reset, set, toggleAi, toggleUnsub, typed, up, useStore, win } from "@/lib/store"

const Line = ({ label, children }: { label?: string; children: React.ReactNode }) => (
  <div className="flex min-h-12 flex-wrap items-center gap-2 py-1.5">
    {label && <span className="w-16 text-muted-foreground">{label}</span>}
    {children}
  </div>
)

/** Looks like a title. Turns gray under the pointer, because it can be changed in place. */
function CampaignName() {
  const S = useStore()
  const box = "title col-start-1 row-start-1 px-2 pt-0.5 pb-1.5"
  return (
    <h1 className="-mx-2 inline-grid max-w-full min-w-0 rounded-[14px] transition-colors hover:bg-(--ctl) has-focus:bg-(--ctl)">
      <span aria-hidden className={`${box} invisible overflow-hidden whitespace-pre`}>{S.name || NAME}</span>
      <input
        aria-label="Campaign name"
        title="Change the name"
        size={1}
        maxLength={80}
        value={S.name}
        placeholder={NAME}
        className={`${box} w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground`}
        onFocus={(e) => S.name === NAME && e.target.select()}
        onChange={(e) => set({ name: e.target.value, saved: false })}
        onBlur={() => set({ name: S.name.trim() || NAME })}
        onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape") && e.currentTarget.blur()}
      />
    </h1>
  )
}

/** Opens and closes the AI block. While the block is closed, a metal ring shows where AI is. */
function AiButton() {
  const S = useStore()
  const button = (
    <Button variant="tint" data-t="ai" className="gap-1.5! pr-2.5! pl-1.5! max-sm:px-3! max-sm:[&_.deck-badge]:hidden" aria-pressed={!S.hide} aria-label={S.hide ? "Show AI assistant" : "Hide AI assistant block"} onClick={toggleAi}>
      <Badge small tone="ai"><SparklesIcon /></Badge> AI
    </Button>
  )
  return S.hide ? <MetalRing>{button}</MetalRing> : button
}

function Message() {
  const S = useStore()
  const [over, setOver] = React.useState(false)
  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes("Files")
  return (
    <Card
      id="b-mail"
      className={(over ? " ring-2 ring-[var(--select)]" : "")}
      onDragOver={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        setOver(false)
        attachBlobs(e.dataTransfer.files)
      }}
    >
      <CardContent className="px-4 py-1 [&>*+*:not([hidden])]:border-t">
        <Line label="From">
          <span>
            Alex Morgan <span className="text-muted-foreground">&lt;alex@example.com&gt;</span>
          </span>
        </Line>
        <div id="b-to">
          <Line label="To">
            <RecipientsField />
            {bad().length > 0 && (
              <Button variant="destructive" size="sm" onClick={() => win({ rec: true })}>
                {plural(bad().length, "wrong address", "wrong addresses")}
              </Button>
            )}
          </Line>
        </div>
        <Line label={S.ab ? "Subject A" : "Subject"}>
          <Editable id="subject" aria-label="Subject" data-ph="What is your email about?" className="min-w-32 flex-1 py-1" />
          <Button variant="secondary" size="sm" onClick={() => (S.ab ? set({ ab: false }) : needs("ab", () => set({ ab: true })))}>
            {S.ab ? "Remove A/B test" : <>A/B test <Tier className="-mr-1.5 bg-white!">Professional</Tier></>}
          </Button>
        </Line>
        <div hidden={!S.ab}>
          <Line label="Subject B">
            <Editable id="subjectB" aria-label="Subject B" data-ph="Second subject. We compare which one is opened more" className="min-w-32 flex-1 py-1" />
          </Line>
        </div>
      </CardContent>
      <CardContent className="pt-2">
        <div id="b-text">
          <Editable id="body" aria-multiline aria-label="Email text" data-ph="Write your email here" className="letter min-h-40 px-1 py-2 text-[15px] leading-relaxed" />
          {S.unsub && (
            <div className="mt-2 mb-3 px-1">
              <UnsubscribeLine onRemove={() => set({ unsub: false })} />
            </div>
          )}
          {S.sig && (
            <div className="mt-2 mb-4">
              <Branding onRemove={() => needs("sig", () => set({ sig: false }))} />
            </div>
          )}
          <MailFiles />
          <AiAssistant />
          <Toolbar>
            <AiButton />
            <TemplateMenu />
          </Toolbar>
        </div>
      </CardContent>
    </Card>
  )
}

function FollowUps() {
  const S = useStore()
  return (
    <Card id="b-fu">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Follow-ups <Tier>Professional</Tier>
        </CardTitle>
        <CardDescription>A second email to people who did not reply. It goes out by itself and stops when they answer.</CardDescription>
        {S.fus.length < 5 && (
          <CardAction>
            <Button variant="outline" onClick={() => (S.fus.length ? addFollowUp() : needs("followups", addFollowUp))}>
              <PlusIcon /> {S.fus.length ? "Add another" : "Add follow-up"}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {S.fus.length > 0 && (
        <CardContent className="grid gap-4 p-4">
          {S.fus.map((f, i) => (
            <div key={f.id} className="grid gap-3 not-first:border-t not-first:pt-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">Email {i + 2}</span> after
                <Pick label="Days" value={String(f.days)} items={[2, 3, 5, 7, 14].map((d) => ({ value: String(d), label: `${d} days` }))} onChange={(v) => ((f.days = +v), up())} />
                to people who
                <Pick label="Condition" value={f.who} items={["did not reply", "did not open"].map((v) => ({ value: v, label: v }))} onChange={(v) => ((f.who = v), up())} />
                <Button variant="ghost" size="icon" className="ml-auto" aria-label="Remove follow-up" onClick={() => dropFollowUp(i)}>
                  <Trash2Icon />
                </Button>
              </div>
              <Editable key={f.rev} html={f.html} data-fu={i} aria-multiline aria-label="Follow-up text" data-ph="Write the follow-up here" className="letter min-h-16 text-[15px]" />
              {S.unsub && <UnsubscribeLine />}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => win({ tpl: true, tplFor: i })}>
                  <FileTextIcon /> Use a template
                </Button>
                <Button variant="tint" size="sm" onClick={() => fillFollowUp(i, reminder())}>
                  <SparklesIcon /> Write with AI
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  )
}

function Settings() {
  const S = useStore()
  const Toggle = ({ k, title, note, tier, on, change }: { k: string; title: string; note: string; tier?: string; on: boolean; change: () => void }) => (
    <Switch
      id={k}
      side="left"
      checked={on}
      onCheckedChange={change}
      className="items-center! rounded-[10px] bg-(--ctl) px-3 py-2.5 shadow-[inset_0_0_0_1px_rgb(24_24_27/0.065)]"
      description={note}
      label={
        <span className="flex items-center gap-2 font-medium">
          {title} {tier && <Tier>{tier}</Tier>}
        </span>
      }
    />
  )
  return (
    <Card id="b-set">
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 lg:grid-cols-3">
          {Toggle({ k: "opens", title: "Track opens", note: "See who opened the email", on: S.opens, change: () => set({ opens: !S.opens }) })}
          {Toggle({ k: "clicks", title: "Track clicks", tier: "Personal", note: "See which links people click", on: S.clicks, change: () => (S.clicks ? set({ clicks: false }) : needs("clicks", () => set({ clicks: true }))) })}
          {Toggle({ k: "unsub", title: "Unsubscribe link", note: "Adds a line at the end of every email", on: S.unsub, change: toggleUnsub })}
        </div>
      </CardContent>
    </Card>
  )
}

/** After sending: what happens now and the way to the list. Under it is the next useful step. */
function Sent() {
  const S = useStore()
  const f = S.fus[0]
  const later = S.when === "sched"
  return (
    <div id="sent" className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-4 pt-2 pb-10">
      <div className="frame">
        <div className="well grid justify-items-center px-5 py-12 text-center sm:py-16">
          <span aria-hidden className="still-plate mb-5 grid size-14 place-items-center rounded-[16px] text-[#323232] [&_svg]:size-7">
            {later ? <CalendarClockIcon /> : S.when === "auto" ? <TimerIcon /> : <SendIcon />}
          </span>
          <h1 className="title text-balance">{later ? "Campaign scheduled" : S.when === "auto" ? "Autopilot is on" : `${plural(S.sent, "email is", "emails are")} on the way`}</h1>
          <p className="mt-2.5 max-w-md text-[15px] text-balance text-muted-foreground">
            {later
              ? `${plural(S.sent, "email goes", "emails go")} out ${new Date(S.date).toLocaleString("en-US", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}. You can close this page.`
              : S.when === "auto"
                ? `${S.perDay} emails a day, ${S.from} to ${S.to}, until all ${S.sent} are sent. You can close this page.`
                : "They go out one by one. You can close this page, sending will not stop."}
          </p>
          <Button size="lg" data-t="campaigns" className="mt-6" onClick={() => go("campaigns")}>
            View campaigns
          </Button>
          <Feedback />
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{f ? `Email 2 goes out in ${f.days} days` : "Write to those who don’t reply"}</CardTitle>
          <CardDescription>{f ? `Only to people who ${f.who}. It stops as soon as someone answers.` : "Prepare a second email now. It goes out in 3 days, only to people who stayed silent."}</CardDescription>
          {!f && (
            <CardAction>
              <Button variant="outline" onClick={() => needs("followups", () => addFollowUp(reminder()))}>Add a follow-up</Button>
            </CardAction>
          )}
        </CardHeader>
      </Card>
    </div>
  )
}

/** Puts the tag between words, never inside one, and keeps one space on each side of it. */
function moveTag(tag: HTMLElement, r: Range) {
  const letter = /[\p{L}\p{N}]/u
  const t = r.startContainer
  if (t instanceof Text) {
    let i = r.startOffset
    while (i > 0 && i < t.data.length && letter.test(t.data[i - 1]) && letter.test(t.data[i])) i++
    r.setStart(t, i)
    r.collapse(true)
  }
  const before = tag.previousSibling
  const after = tag.nextSibling
  r.insertNode(tag)
  if (before instanceof Text && after instanceof Text && before !== tag.previousSibling && /\s$/.test(before.data) && /^\s/.test(after.data)) after.deleteData(0, 1)
  const prev = tag.previousSibling
  const next = tag.nextSibling
  if (prev instanceof Text && letter.test(prev.data.at(-1) || "")) prev.appendData(" ")
  if (next instanceof Text && letter.test(next.data[0] || "")) next.insertData(0, " ")
}

/** Typing, pasting and moving tags inside the editors. */
function useEditors() {
  const S = useStore()
  const drag = React.useRef<HTMLElement | null>(null)
  const ed = (e: React.SyntheticEvent) => (e.target as Element).closest<HTMLElement>(".ed")
  return {
    onInput: (e: React.FormEvent) => {
      const t = ed(e)
      if (!t) return
      if (t.dataset.fu) S.fus[+t.dataset.fu].html = t.innerHTML
      typed()
    },
    onFocus: (e: React.FocusEvent) => {
      if (e.target.id === "body") firstLine()
    },
    onPaste: (e: React.ClipboardEvent) => {
      if (!ed(e)) return
      e.preventDefault()
      document.execCommand("insertText", false, e.clipboardData.getData("text/plain"))
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && ed(e)?.id.startsWith("subject")) e.preventDefault()
    },
    onDragStart: (e: React.DragEvent) => {
      const t = e.target as HTMLElement
      if (t.classList?.contains("tag") && ed(e)) {
        drag.current = t
        endHint("drag")
        e.dataTransfer.setData("text/plain", "")
        e.dataTransfer.effectAllowed = "move"
      }
    },
    onDragOver: (e: React.DragEvent) => {
      if (drag.current && ed(e)) e.preventDefault()
    },
    onDrop: (e: React.DragEvent) => {
      const tag = drag.current
      drag.current = null
      if (!tag || !ed(e)) return
      e.preventDefault()
      let r: Range | null = document.caretRangeFromPoint?.(e.clientX, e.clientY) ?? null
      if (!r) {
        const p = document.caretPositionFromPoint?.(e.clientX, e.clientY)
        if (p) {
          r = document.createRange()
          r.setStart(p.offsetNode, p.offset)
        }
      }
      if (r && !tag.contains(r.startContainer)) moveTag(tag, r)
      typed()
    },
  }
}

export function App() {
  const S = useStore()
  const editors = useEditors()
  React.useEffect(boot, [])
  return (
    <TooltipProvider>
      <MetalPaint />
      <AnimatedSidebarProvider className="h-svh min-h-0 flex-col bg-background">
        <Navbar />
        <div className="flex min-h-0 flex-1 md:pl-6 xl:pl-7">
          <AppSidebar />
          <AnimatedSidebarInset id="scroll" className="m-0! min-h-0 bg-transparent! overflow-y-auto rounded-none! px-4 shadow-none! sm:px-6 md:pl-8 xl:pr-7">
            <div hidden={!!S.sent || W.page !== "campaign"} className="mx-auto w-full max-w-[1080px] flex-1 pt-2 pb-4" {...editors}>
              <header className="mb-5 flex items-center gap-3">
                <CampaignName />
                {S.saved && <span className="shrink-0 text-[13px] text-muted-foreground">Draft saved</span>}
              </header>
              <div id="col" className="relative grid grid-cols-[minmax(0,1fr)] content-start gap-4">
                <Message />
                <Tips />
                <Hint />
                <FollowUps />
                <Settings />
                <p className="px-3.5 text-[13px] text-muted-foreground">
                  Prototype: contacts and AI texts are examples, one-time price is an example, nothing is sent or charged.{" "}
                  <Button variant="link" size="sm" className="h-auto! px-0" onClick={() => reset()}>
                    Start over
                  </Button>
                </p>
              </div>
            </div>
            {W.page === "pricing" ? (
              <Pricing />
            ) : W.page === "campaigns" ? (
              <Campaigns />
            ) : S.sent ? (
              <Sent />
            ) : (
              <SendBar />
            )}
          </AnimatedSidebarInset>
        </div>
      </AnimatedSidebarProvider>
      <RecipientsDialog />
      <TemplatesDialog />
      <PreviewDialog />
      <RowsDialog />
      <DriveDialog />
      <FeatureDialog host="root" />
      <Toaster position="bottom-right" visibleToasts={1} offset={{ bottom: 96, right: 32 }} mobileOffset={{ bottom: 176 }} />
    </TooltipProvider>
  )
}
