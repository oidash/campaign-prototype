import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUpIcon, ArrowUpRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, RepeatIcon, SearchIcon, SparklesIcon, Trash2Icon, Undo2Icon, XIcon } from "@/components/icons"

import { MetalIcon, MetalPlate } from "@/components/metal"
import { AskField, type AskHandle } from "@/components/ask-field"
import { Html, Pick, Tier } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/uistacks/input"
import { Textarea } from "@/components/uistacks/textarea"
import WarmTooltip from "@/components/warm-tooltip"
import { ASKS, GOALS, TONES, fmt, plural, type Contact } from "@/lib/data"
import { ENHANCE, W, again, aiPeople, askAi, colorOf, el, enhance, enhancers, good, insertAi, letterOf, line, nameError, needs, removeAi, set, stopAi, tagHtml, tagNames, takeVariant, text, toggleAi, useStore, view, win, write, writeAi } from "@/lib/store"

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-1.5">{children}</div>
const Act = ({ main, ...props }: { main?: boolean } & React.ComponentProps<typeof Button>) => <Button size="sm" variant={main ? "default" : "outline"} {...props} />
/** The bottom line of Ghost Complete: quiet ways back on the left, the one black button that confirms on the right. */
const Actions = ({ quiet, children }: { quiet: React.ReactNode; children: React.ReactNode }) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <div className="flex min-w-0 flex-wrap items-center gap-0.5">{quiet}</div>
    <div className="flex shrink-0 items-center gap-2">{children}</div>
  </div>
)
const Quiet = (props: React.ComponentProps<typeof Button>) => <Button size="sm" variant="ghost" className="gap-1.5! px-2! text-muted-foreground! hover:text-foreground! [&_svg]:size-[15px]! max-sm:[&_svg]:hidden" {...props} />
const Goals = () => Object.keys(GOALS).map((g) => <Act key={g} onClick={() => write(g)}>{g}</Act>)
const tones = TONES.map((t) => ({ value: t, label: t }))

/** "Emma, Liam and 176 others": shows that the list is known without explaining it. */
const who = () => {
  const names = good().slice(0, 2).map((c) => view(c)["First name"] || c.Email)
  const rest = good().length - names.length
  return names.join(rest > 0 ? ", " : " and ") + (rest > 0 ? ` and ${fmt(rest)} ${rest === 1 ? "other" : "others"}` : "")
}

const nameOf = (c: Contact) => [view(c)["First name"], view(c)["Last name"]].filter(Boolean).join(" ") || c.Email
const titleOf = (c: Contact) => [nameOf(c), view(c).Company].filter(Boolean).join(", ")

/** "1 of 3" with arrows: walks through what AI wrote. */
function Pager({ count, what }: { count: number; what: string }) {
  const S = useStore()
  const go = (d: number) => set({ at: (S.at + d + count) % count })
  if (count < 2) return null
  return (
    <div role="group" aria-label={`Choose ${what}`} className="flex items-center">
      <Button variant="ghost" size="icon-sm" className="size-7!" aria-label={`Previous ${what}`} onClick={() => go(-1)}>
        <ChevronLeftIcon />
      </Button>
      <span aria-live="polite" className="min-w-11 text-center text-[13px] tabular-nums">
        {S.at + 1} of {count}
      </span>
      <Button variant="ghost" size="icon-sm" className="size-7!" aria-label={`Next ${what}`} onClick={() => go(1)}>
        <ChevronRightIcon />
      </Button>
    </div>
  )
}
/** The right side of the title: the switch between texts, the way to the full list, stop. The whole block can be hidden at any moment. */
function Controls() {
  const S = useStore()
  const lines = S.ask === "each" && !!S.aiState
  return (
    <>
      {S.busy ? (
        <Act variant="ghost" className="h-7!" onClick={stopAi}>
          Stop
        </Act>
      ) : lines ? (
        <Pager count={aiPeople().length} what="person" />
      ) : (
        !S.ask && <Pager count={S.vars.length} what="version" />
      )}
      {!S.busy && lines && good().length > 0 && (
        <WarmTooltip content={`See all ${fmt(good().length)}`} size="sm" arrow={false} radius={8} surfaceColor="#ffffff" inkColor="#18181b">
          <Button variant="ghost" size="icon-sm" className="size-7!" aria-label="See the text of every person" onClick={() => needs("ai", () => win({ rows: true }))}>
            <ArrowUpRightIcon />
          </Button>
        </WarmTooltip>
      )}
      <Button variant="ghost" size="icon-sm" className="size-7! [&_svg]:size-4!" aria-label="Hide AI assistant" onClick={toggleAi}>
        <XIcon />
      </Button>
    </>
  )
}
/** Every new text comes into focus, as the suggestion in Ghost Complete. */
function Reveal({ id, children }: { id: string | number; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div key={id} initial={reduce ? false : { opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.19 }}>
      {children}
    </motion.div>
  )
}

const Sorry = () => <span className="text-[13px] px-1 text-muted-foreground">Example text, live AI did not answer</span>

/** The product's AI field: name the tag, say what to write, choose the tone. Then check the first three. */
function EachForm() {
  const S = useStore()
  const wrong = nameError()
  const columns = tagNames().filter((t) => !/mail/i.test(t))
  const saved = S.fields.some((f) => f.id === S.aiId)
  const ask = React.useRef<AskHandle>(null)
  /** An idea is offered only when the list has the columns it speaks about. */
  const ideas = ASKS.filter((a) => [...a.text.matchAll(/\{(.+?)\}/g)].every((m) => columns.includes(m[1])))
  if (S.aiState && !S.busy) {
    const c = aiPeople()[S.at] || aiPeople()[0]
    return (
      <>
        <Reveal id={c.Email}>
          <label className="grid gap-1.5">
            <span className="text-[13px] text-muted-foreground">
              For <span className="font-medium text-foreground">{titleOf(c)}</span>
            </span>
            <Textarea id="ai-line" minRows={2} maxRows={6} value={S.aiLines[c.Email] ?? line(view(c))} onValueChange={(v) => set({ aiLines: { ...S.aiLines, [c.Email]: v } })} />
          </label>
        </Reveal>
        {S.aiState === "example" && <Sorry />}
        <Actions
          quiet={
            <>
              <Quiet onClick={() => set({ aiState: "" })}><Undo2Icon /> Change the request</Quiet>
              <Quiet onClick={saved ? removeAi : () => set({ ask: "" })}>{saved ? <><Trash2Icon /> Remove</> : <><XIcon /> Cancel</>}</Quiet>
            </>
          }
        >
          <span className="max-sm:hidden"><Tier>Professional</Tier></span>
          <Act main onClick={() => needs("ai", insertAi)}>
            {saved ? "Save changes" : "Insert"} <CheckIcon />
          </Act>
        </Actions>
      </>
    )
  }
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="grid content-start gap-1.5">
          <label htmlFor="ai-name" className="font-medium">
            Tag name
          </label>
          <Input id="ai-name" maxLength={40} placeholder="Icebreaker" aria-invalid={!!wrong} disabled={!!S.busy} value={S.aiName} onChange={(e) => set({ aiName: e.target.value })} />
          <span className={"text-[13px] " + (wrong ? "text-destructive" : "text-muted-foreground")}>
            {wrong || (
              <>
                In the email: <span className="tag ai cursor-default">{S.aiName.trim() || "Icebreaker"}</span>
              </>
            )}
          </span>
        </div>
        <div className="grid content-start gap-1.5">
          <span id="ai-ask-label" className="font-medium" onClick={() => ask.current?.focusEnd()}>
            What should it say to each person?
          </span>
          <AskField
            ref={ask}
            id="ai-ask"
            labelledBy="ai-ask-label"
            placeholder="In your own words. For example: one friendly sentence about what their company does"
            value={S.aiAsk}
            disabled={!!S.busy}
            onValueChange={(aiAsk) => set({ aiAsk })}
            toolbar={<Pick label="Tone" className="h-8!" value={S.aiTone} items={tones} onChange={(aiTone) => set({ aiTone })} />}
          />
          <Row>
            {columns.map((t) => (
              <button key={t} type="button" data-column={t} disabled={!!S.busy} data-c={colorOf(t)} className="tag cursor-pointer!" onClick={() => ask.current?.put(t)} dangerouslySetInnerHTML={{ __html: tagHtml(t) }} />
            ))}
          </Row>
        </div>
      </div>
      {!S.aiAsk && ideas.length > 0 && (
        <Row>
          <span className="mr-1 text-muted-foreground">Ideas:</span>
          {ideas.map((a) => (
            <Act key={a.label} onClick={() => (set({ aiAsk: a.text }), requestAnimationFrame(() => ask.current?.focusEnd()))}>
              {a.label}
            </Act>
          ))}
        </Row>
      )}
      <Actions quiet={<Quiet onClick={() => (saved ? set({ aiState: "live" }) : set({ ask: "" }))}><Undo2Icon /> Back</Quiet>}>
        <Act main data-t="each" disabled={!S.aiAsk.trim() || !!wrong || !!S.busy} onClick={writeAi}>
          Write <ArrowUpIcon />
        </Act>
      </Actions>
    </>
  )
}

/** Paragraphs that differ from the email are marked, so it is clear what AI did. */
const marked = (html: string) => {
  const flat = (e: Element) => e.textContent!.replace(/\s+/g, " ").trim()
  const now = new Set([...el("body").children].map(flat))
  const d = document.createElement("div")
  d.innerHTML = html
  if (text("body")) [...d.children].forEach((p) => flat(p) && !now.has(flat(p)) && p.classList.add("ai-changed"))
  return d.innerHTML
}
/** One of the texts AI offers. The email stays as it is until the person takes one. */
function Offer() {
  const S = useStore()
  const v = S.vars[S.at] || S.vars[0]
  const old = !!text("body") && !!v.body
  return (
    <>
      <Reveal id={S.at}>
        <div id="offer" className="px-1 text-[15px] leading-relaxed">
          {v.subject && <Html className={"font-medium " + (v.body ? "mb-3" : "")} html={v.subject} />}
          {v.body && <Html className="letter -mx-1.5 max-h-80 overflow-y-auto px-1.5 [&>p:last-child]:mb-0" html={marked(v.body)} />}
        </div>
      </Reveal>
      {S.example && <Sorry />}
      <Actions
        quiet={
          <>
            <Quiet onClick={() => set({ vars: [], at: 0 })}><Undo2Icon /> {old ? "Keep mine" : "Back"}</Quiet>
            <Quiet onClick={() => again()}><RepeatIcon /> Try again</Quiet>
          </>
        }
      >
        <Act main onClick={takeVariant}>{old ? "Replace my text" : v.body ? "Use this email" : "Use this subject"} <CheckIcon /></Act>
      </Actions>
    </>
  )
}
/** Version 1: the field about the email. Under it are topics for an empty email, or changes for a written one. */
function Compose() {
  const S = useStore()
  const go = () => S.own.trim() && (S.wrote ? enhance() : write())
  return (
    <>
      <textarea
        id="own"
        rows={2}
        aria-label={S.wrote ? "What to change" : "What the email is about"}
        placeholder={S.wrote ? "Say what to change, or choose below" : good().length ? `What shall we write to ${who()}?` : "What is the email about? Say it in your own words"}
        className="field-sizing-content max-h-40 min-h-12 w-full resize-none bg-transparent px-1 text-[15px] leading-6 outline-none placeholder:text-muted-foreground"
        value={S.own}
        disabled={!!S.busy}
        onChange={(e) => set({ own: e.target.value })}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          go()
        }}
      />
      <div className="flex items-end justify-between gap-2">
        <Row>
          {S.wrote
            ? enhancers().map((k) => (
                <Act key={k} data-enhance={k} onClick={() => enhance(k)}>
                  {k === "improve" && <span className="ai-icon -ml-0.5 [&_svg]:size-4!"><MetalIcon><SparklesIcon /></MetalIcon></span>}
                  {ENHANCE[k].label}
                </Act>
              ))
            : Goals()}
        </Row>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="max-sm:hidden">
            <Pick label="Tone" className="h-8!" value={S.tone} items={tones} onChange={(tone) => set({ tone })} />
          </span>
          <Button size="icon-sm" data-t="gen" aria-label={S.wrote ? "Improve the text" : "Write the email"} disabled={!S.own.trim() || !!S.busy} onClick={go}>
            <ArrowUpIcon />
          </Button>
        </div>
      </div>
    </>
  )
}
/** The main feature has its own place in the block. The example is about a real person from the list. */
function Personal() {
  const S = useStore()
  const c = good()[0]
  return (
    <button
      type="button"
      id="personal"
      disabled={!!S.busy}
      className="well mt-1.5 flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left outline-none transition-colors hover:bg-[#fafafb] focus-visible:ring-1 focus-visible:ring-[var(--select)]"
      onClick={() => (c ? askAi() : win({ rec: true, recNext: askAi }))}
    >
      <MetalPlate><SparklesIcon /></MetalPlate>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-medium">
          {S.ai ? "Add one more personal line" : "Personalize for each person"} <Tier>Professional</Tier>
        </span>
        <span className="block truncate text-[13px] text-muted-foreground">{c ? <>For {titleOf(c)}: “{line(view(c))}”</> : "Add recipients, and everyone gets a line of their own"}</span>
      </span>
      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
/** The look of Ghost Complete: a gray frame, the title in one line, the work on a white well. */
function Ghost() {
  const S = useStore()
  const reduce = useReducedMotion()
  const mode = S.ask || (S.vars.length ? "offer" : "compose")
  return (
    <>
      <div className="flex h-10 items-center gap-2 pr-1 pb-1 pl-2.5 text-muted-foreground">
        <motion.span className="flex [&_svg]:size-4" animate={S.busy && !reduce ? { scale: [1, 0.8, 1], rotate: [0, 20, 0] } : { scale: 1, rotate: 0 }} transition={{ duration: S.busy && !reduce ? 1 : 0.19, repeat: S.busy && !reduce ? Infinity : 0 }}>
          <SparklesIcon />
        </motion.span>
        <h2 className="min-w-0 flex-1 truncate text-[13px] font-medium">{S.busy ? "AI Assistant is writing" : "AI Assistant"}</h2>
        <Controls />
      </div>
      <div key={mode + S.aiState} inert={!!S.busy} className={"well grid gap-3 p-3 animate-in fade-in duration-200 " + (S.busy ? "opacity-60" : "")}>
        {mode === "each" ? <EachForm /> : mode === "offer" ? <Offer /> : <Compose />}
      </div>
      {mode === "compose" && <Personal />}
    </>
  )
}

/** The assistant lives inside the email, above the text tools, so it does not cover or move the text. */
export function AiAssistant() {
  const S = useStore()
  const ref = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    if (S.ask || S.vars.length) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [S.ask, S.aiState, S.vars])
  if (S.hide) return null
  return (
    <section ref={ref} id="assistant" aria-label="AI assistant" aria-busy={!!S.busy} className="ai-block gray mt-2 mb-1.5 scroll-mb-32 rounded-[22px] p-1.5 text-sm">
      <Ghost />
    </section>
  )
}

const PART = 60
/** Every person on the list with the text AI wrote for them. On the right is the whole email of the chosen one. */
function Rows() {
  const S = useStore()
  const [find, setFind] = React.useState("")
  const [max, setMax] = React.useState(PART)
  const [mail, setMail] = React.useState(good()[0]?.Email)
  const q = find.trim().toLowerCase()
  const shown = good().filter((c) => !q || `${titleOf(c)} ${c.Email} ${line(view(c))}`.toLowerCase().includes(q))
  const c = shown.find((x) => x.Email === mail) || shown[0]
  const saved = S.fields.some((f) => f.id === S.aiId)
  return (
    <>
      <DialogHeader>
        <DialogTitle>{S.aiName.trim() || "Icebreaker"} for {plural(good().length, "person", "people")}</DialogTitle>
        <DialogDescription>Look through what AI wrote and change any text.</DialogDescription>
      </DialogHeader>
      <div className="grid min-h-0 flex-1 gap-1.5 max-md:grid-rows-[45%_1fr] md:grid-cols-[1fr_1.15fr]">
        <DialogBody className="flex min-h-0 flex-col gap-2 p-1.5!">
          <Input aria-label="Find a person" placeholder="Find a person or a word" leadingIcon={<SearchIcon />} value={find} onChange={(e) => (setFind(e.target.value), setMax(PART))} />
          <div id="rows" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {shown.slice(0, max).map((x) => (
              <button key={x.Email} type="button" aria-pressed={x === c} className="block w-full cursor-pointer rounded-[10px] px-2.5 py-2 text-left outline-none hover:bg-[rgb(24_24_27/0.03)] focus-visible:ring-1 focus-visible:ring-[var(--select)] focus-visible:ring-inset aria-pressed:bg-(--menu-highlight)" onClick={() => setMail(x.Email)}>
                <span className="block truncate text-[13px] text-muted-foreground">{titleOf(x)}</span>
                <span className="line-clamp-2">{line(view(x))}</span>
              </button>
            ))}
            {!shown.length && <p className="p-2.5 text-muted-foreground">Nobody found</p>}
            {shown.length > max && <Act variant="ghost" className="m-1" onClick={() => setMax(max + PART)}>Show more</Act>}
          </div>
        </DialogBody>
        <DialogBody className="overflow-y-auto">
          {c && (
            <div key={c.Email} className="grid gap-4">
              <label className="grid gap-1.5">
                <span className="font-medium">Text for {nameOf(c)}</span>
                <Textarea id="row-line" minRows={2} maxRows={6} value={S.aiLines[c.Email] ?? line(view(c))} onValueChange={(v) => set({ aiLines: { ...S.aiLines, [c.Email]: v } })} />
              </label>
              <div className="border-t pt-4">
                <p className="mb-3 text-[13px] text-muted-foreground">The whole email, to {c.Email}</p>
                <Html className="letter text-[15px] leading-relaxed" html={letterOf(c)} />
              </div>
            </div>
          )}
        </DialogBody>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => win({ rows: false })}>Back</Button>
        <Button onClick={() => needs("ai", insertAi)}>{saved ? "Save changes" : "Insert into the email"}</Button>
      </DialogFooter>
    </>
  )
}
export function RowsDialog() {
  useStore()
  return (
    <Dialog open={W.rows && W.page === "campaign"} onOpenChange={(rows) => win({ rows })}>
      <DialogContent className="flex h-[min(44rem,calc(100dvh-2rem))] flex-col sm:max-w-5xl">
        <Rows />
      </DialogContent>
    </Dialog>
  )
}
