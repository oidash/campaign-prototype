import { useSyncExternalStore } from "react"
import { toast } from "sonner"

import { notify } from "@/components/notify"

import { CFG, GOALS, LINES, MORE, TEMPLATES, draft, esc, fmt, kindOf, okMail, plural, people, type Contact, type Template } from "@/lib/data"

import { badgeHtml } from "@/lib/deck"
import { FEATURES, type FeatureKey } from "@/lib/features"
import type { MailFile } from "@/lib/files"

/** A campaign that was sent. `starts` is the time of the start, for Autopilot its hours of the day. */
export type Past = { id: number; name: string; src: string; total: number; at: number; when: string; starts: string; fus: FollowUp[]; people: { name: string; email: string }[]; subject: string; opens: boolean; clicks: boolean; unsub: boolean; /** When it was paused, 0 while it goes on. */ paused: number }
export type FollowUp = { id: number; rev: number; days: number; who: string; html: string }
export type Plan = "Free" | "Personal" | "Professional"
/** One of the texts AI offers. Without a subject the current one stays. */
export type Variant = { subject?: string; body?: string }
/** A text that AI writes separately for each person. In the email it is one tag. */
export type Field = { id: number; name: string; ask: string; tone: string; lines: Record<string, string>; pattern: string }

/** The name a campaign has until someone changes it. */
export const NAME = "New campaign"
/** The form for a new personal text. */
const blank = () => ({ aiId: 0, aiAsk: "", aiName: "", aiTone: "Friendly", aiState: "" as "" | "live" | "example", aiLines: {} as Record<string, string>, aiPattern: "" })
/** Sent campaigns stay on this device, so a sending one is still in the list after the page was closed. */
const SENT = "campaigns-sent"
const remembered = (): Past[] => {
  try {
    return JSON.parse(localStorage.getItem(SENT) || "[]")
  } catch {
    return []
  }
}
const keepSent = () => {
  try {
    localStorage.setItem(SENT, JSON.stringify(S.past))
  } catch {
    // Without storage the list lives until the page is closed.
  }
}
const fresh = () => ({
  list: null as Contact[] | null,
  src: "",
  /** What stands in the To field: lists and people, or "own" for a list set up in the window. */
  picks: [] as string[],
  cols: [] as string[],
  map: {} as Record<string, string>,
  plan: "Free" as Plan,
  /** How the plan is paid. Team seats follow it, as in the product. */
  period: "year" as "year" | "month",
  /** Team seats on top of the person's own. */
  seats: 0,
  once: false,
  pay: "free",
  ab: false,
  wrote: false,
  /** The current text was written or improved by AI, so there is no need to offer that again. */
  byAi: false,
  skip: {} as Record<string, boolean>,
  hide: false,
  /** "each" while the form for the personal text is open in the assistant. */
  ask: "" as "" | "each",
  /** What AI offers to choose from, and which one is on the screen. For the personal text `at` counts people. */
  vars: [] as Variant[],
  at: 0,
  /** The texts are ready examples, because live AI did not answer. */
  example: false,
  /** What was asked last, for "Try again". */
  last: { goal: "", action: "" },
  busy: "" as "" | "write" | "each",
  goal: "",
  tone: "Friendly",
  own: "",
  files: [] as MailFile[],
  fus: [] as FollowUp[],
  when: "now",
  date: "",
  perDay: 50,
  from: "09:00",
  to: "17:00",
  opens: true,
  clicks: false,
  unsub: false,
  /** The addresses that were checked, as one line. Another list has to be checked again. */
  verified: "",
  /** Addresses that were wrong in a list: what the person wrote instead, or null when the contact was removed. */
  fixed: {} as Record<string, string | null>,
  sig: true,
  ai: false,
  fields: [] as Field[],
  ...blank(),
  mine: [] as Template[],
  sent: 0,
  /** How the person rated making this campaign. */
  feedback: { stars: 0, comment: "", rated: false },
  /** Everything that was sent, the newest first. */
  past: remembered(),
  saved: false,
  name: NAME,
  html: { subject: "", subjectB: "", body: "" } as Record<string, string>,
})
export let S = fresh()

// Which windows are open. Not part of the draft.
export const W = { page: "campaign" as "campaign" | "campaigns" | "pricing", /** The campaign that is open in the list. */ open: 0, rec: false, /** Which way to add contacts is open first. */ recTab: "", /** The paid feature that brought the person to the plans. */ focus: "" as "" | FeatureKey, tpl: false, tplFor: -1, prev: false, /** The preview shows the list of all emails. */ prevAll: false, drive: false, send: false, save: false, rows: false, /** What goes on after the contacts are added in the window. */ recNext: null as null | (() => void), /** The contacts were opened from the preview, so the way back leads there. */ recBack: false, hint: null as Hint | null, hintSeen: false, typing: false, buy: "" as "" | FeatureKey, after: null as null | (() => void), /** Where the daily limit stands: next to Save, or at the top right. Only for comparing. */
  limit: "bottom" as "bottom" | "top",
}

// The hint in the email stays until there is something in it, also when the cursor is already there.
const markEmpty = () => {
  const b = document.getElementById("body")
  if (b) b.toggleAttribute("data-empty", !b.textContent!.trim() && b.children.length < 2 && !b.querySelector("li,table,img,blockquote"))
}
let version = 0
const subs = new Set<() => void>()
export const up = () => {
  version++
  keepSent()
  address()
  markEmpty()
  subs.forEach((f) => f())
}
export const useStore = () => {
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => version
  )
  return S
}

/* limits */
export const has = (p: Plan) => p === "Free" || S.plan === p || S.plan === "Professional"
export const pro = () => S.plan === "Professional"
export const good = () => (S.list || []).filter((c) => okMail(c.Email))
export const bad = () => (S.list || []).filter((c) => !okMail(c.Email))
export const cap = () => (pro() ? CFG.google : S.plan === "Personal" ? CFG.personal : CFG.free)
export const over = () => good().length > cap() && S.when !== "auto"
export const today = () => Math.min(good().length, S.pay === "once" ? CFG.google : cap())

/* email text lives in contenteditable elements */
export const el = (id: string) => document.getElementById(id) as HTMLElement
export const text = (id: string) => el(id)?.textContent?.trim() || ""
/** What is inside a tag. The email and the AI block take it from here, so they never differ. */
export const tagHtml = (t: string) => badgeHtml(t) + esc(t)
export const badge = (t: string) => `<span class="tag" contenteditable="false" draggable="true" data-t="${esc(t)}" data-c="${colorOf(t)}">${tagHtml(t)}</span>`
const aiBadge = (f: Field) => `<span class="tag ai" contenteditable="false" draggable="true" data-t="AI line" data-ai="${f.id}">${esc(f.name)}</span>`
/** Each column keeps its own color in the menu, in the email and in the assistant. */
const KNOWN = ["First name", "Last name", "Company", "Email", "Interest"]
export const colorOf = (t: string) => {
  const i = KNOWN.indexOf(t)
  return i > -1 ? i + 1 : 6 + (Math.max(tagNames().filter((x) => !KNOWN.includes(x)).indexOf(t), 0) % 3)
}
export const rich = (s: string) =>
  s.replace(/\{\{(.+?)\}\}/g, (_, t) => {
    const f = S.fields.find((x) => x.name === t)
    return f ? aiBadge(f) : badge(t)
  })
export const paras = (t: Template) => (t.ps ? t.ps.map((p) => `<p>${rich(p)}</p>`).join("") : t.html || "")

export const view = (c: Contact) => {
  const o = { ...c }
  for (const k in S.map) if (S.map[k]) o[k] = c[S.map[k]]
  return o
}
const fromPattern = (pattern: string, c: Contact) => {
  let whole = !!pattern
  const t = pattern.replace(/\{+(.+?)\}+/g, (_, k) => c[k] || ((whole = false), ""))
  return whole ? t : ""
}
/** What AI wrote for this person. Only the first three are written live, the rest follow the same pattern. */
export const line = (c: Contact, f: Pick<Field, "ask" | "tone" | "lines" | "pattern"> = { ask: S.aiAsk, tone: S.aiTone, lines: S.aiLines, pattern: S.aiPattern }) =>
  f.lines[c.Email] || fromPattern(f.pattern, c) || (c.Interest && c.Company ? LINES[kindOf(f.ask)][f.tone](c) : c.Company ? `I have been following what ${c.Company} does.` : "I have been meaning to write to you.")
export const fill = (html: string, c: Contact) => {
  const d = document.createElement("div")
  d.innerHTML = html
  d.querySelectorAll<HTMLElement>(".tag").forEach((t) => {
    const k = t.dataset.t!
    const m = document.createElement(k === "AI line" ? "mark" : "span")
    const f = S.fields.find((x) => String(x.id) === t.dataset.ai)
    m.textContent = k === "AI line" ? line(view(c), f) : view(c)[k] || ""
    t.replaceWith(m)
  })
  return d.innerHTML
}
export const tagNames = () => (S.list ? S.cols.map((c) => Object.keys(S.map).find((k) => S.map[k] === c) || c) : ["First name", "Last name", "Company"])

/** The text right after a template or AI changed it. The browser cannot undo that change itself. */
let after = ""
let before: { subject: string; body: string; wrote: boolean; byAi: boolean } | null = null
const remember = () => (before = { subject: el("subject").innerHTML, body: el("body").innerHTML, wrote: S.wrote, byAi: S.byAi })
const undoText = () => {
  if (!before) return
  el("subject").innerHTML = before.subject
  el("body").innerHTML = before.body
  S.wrote = before.wrote
  S.byAi = before.byAi
  S.ai = !!el("body").querySelector(".tag.ai")
  before = null
  up()
}
const done = (message: string) => {
  after = el("body").innerHTML
  up()
  notify(message, { undo: undoText })
}
export const setMail = (subject: string, body: string, message: string, byAi = false) => {
  remember()
  const other = el("body").innerHTML !== body
  el("subject").innerHTML = subject
  el("body").innerHTML = body
  S.wrote = true
  nudged = true
  S.byAi = byAi
  S.ask = ""
  S.vars = []
  S.skip["tip-name"] = S.skip["tip-company"] = S.skip["tip-risk"] = false
  S.ai = !!el("body").querySelector(".tag.ai")
  W.hint = null
  done(message)
  // After a ready template AI is the next step. Text that AI has just written does not need it.
  if (other) hintDrag(firstTag(), "Hold and drag a tag to move it", byAi ? undefined : hintAi)
}

let range: Range | null = null
document.addEventListener("selectionchange", () => {
  const s = getSelection()
  const n = s?.anchorNode
  const e = n instanceof Element ? n : n?.parentElement
  if (s?.rangeCount && e?.closest(".ed")) range = s.getRangeAt(0).cloneRange()
})
/** The email is made of paragraphs, so an empty one starts with a paragraph too. */
export const firstLine = () => {
  const b = el("body")
  if (b.innerHTML.trim()) return
  b.innerHTML = "<p><br></p>"
  const s = getSelection()!
  s.collapse(b.firstChild, 0)
}
/** Runs a text tool where the cursor was last, or at the end of the email. */
export const format = (command: string, value?: string) => {
  if (command === "undo" && before && el("body").innerHTML === after) return void (undoText(), toast.dismiss())
  const n = range?.startContainer
  const at = (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>(".letter.ed")
  let r = range
  const host = at?.isConnected ? at : el("body")
  if (host.id === "body") firstLine()
  if (!at?.isConnected || !r?.startContainer.isConnected) {
    r = document.createRange()
    r.selectNodeContents(host.lastElementChild || host)
    r.collapse(false)
  } else r = r!.cloneRange()
  host.focus({ preventScroll: true })
  const s = getSelection()!
  s.removeAllRanges()
  s.addRange(r)
  document.execCommand("styleWithCSS", false, "true")
  document.execCommand("defaultParagraphSeparator", false, "p")
  if (command === "link") {
    if (r.collapsed) document.execCommand("insertHTML", false, `<a href="${esc(value)}">${esc(value!.replace(/^(https?:\/\/|mailto:)/, ""))}</a>&nbsp;`)
    else document.execCommand("createLink", false, value)
  } else {
    // Chrome moves the cursor to the start of a line that becomes a list, so it is put back by its place in the text.
    const keep = /List$/.test(command) && r.collapsed && r.startContainer instanceof Text
    const head = document.createRange()
    head.setStart(host, 0)
    head.setEnd(r.startContainer, r.startOffset)
    let left = head.toString().length
    document.execCommand(command, false, value)
    const texts = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
    while (keep && texts.nextNode()) {
      const n = texts.currentNode as Text
      if (left <= n.length) {
        s.collapse(n, left)
        break
      }
      left -= n.length
    }
  }
  // The next command can come before the browser reports the moved cursor.
  if (s.rangeCount) range = s.getRangeAt(0).cloneRange()
  typed()
}
export const insertTag = (t: string) => {
  if (!range) firstLine()
  const h = document.createElement("template")
  h.innerHTML = badge(t)
  const node = h.content.firstChild!
  let r = range
  if (!r || !r.startContainer.isConnected) {
    r = document.createRange()
    r.selectNodeContents(el("body").lastElementChild || el("body"))
    r.collapse(false)
  }
  r.deleteContents()
  r.insertNode(node)
  // A plain space at the end of a line is dropped by the browser, and the next word would stick to the tag.
  const space = document.createTextNode("\u00a0")
  ;(node as ChildNode).after(space)
  r.setStartAfter(space)
  r.collapse(true)
  range = r.cloneRange()
  const s = getSelection()!
  s.removeAllRanges()
  s.addRange(r)
  typed()
  hintDrag(node as HTMLElement, "Hold and drag to move this tag anywhere")
}

let idle = 0
/** AI was already pointed at for this text. */
let nudged = false
export const typed = () => {
  S.saved = false
  W.typing = true
  // Enhance email comes in place of the topics right away, while the person is still writing.
  if (text("body").length >= 10) S.wrote = true
  clearTimeout(idle)
  idle = window.setTimeout(() => {
    W.typing = false
    const n = text("body").length
    if (!n) S.wrote = S.byAi = nudged = false
    // The first pause in the person's own text: AI can help with it from here on.
    if (n >= 30 && !nudged) {
      nudged = true
      hintAi()
    }
    up()
  }, 900)
  up()
}

/* checks */
const RISK = /\b(free money|guaranteed|act now|100% free|winner|urgent|click here|risk[- ]free|cheap)\b|!!+|\$\$+/i
const greeting = /^\s*(good (morning|afternoon)|hi|hello|dear|hey)\b( (there|all|everyone|everybody|team|friends?|colleagues?)\b)?/i
const texts = (root: Node) => {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const out: Text[] = []
  while (w.nextNode()) out.push(w.currentNode as Text)
  return out
}
const addName = () => {
  const t = texts(el("body")).find((x) => x.data.trim())!
  const m = t.data.match(greeting)!
  const rest = t.data.slice(m[0].length)
  // "Hello there" becomes "Hello Emma".
  t.data = m[0].slice(0, m[0].length - (m[3]?.length || 0)) + " "
  const h = document.createElement("template")
  h.innerHTML = badge("First name")
  t.after(h.content.firstChild!, document.createTextNode(rest || ","))
  up()
}
const showRisk = () => {
  for (const id of ["subject", "body"])
    for (const t of texts(el(id))) {
      const m = t.data.match(RISK)
      if (!m) continue
      el(id).focus()
      const r = document.createRange()
      r.setStart(t, m.index!)
      r.setEnd(t, m.index! + m[0].length)
      const s = getSelection()!
      s.removeAllRanges()
      s.addRange(r)
      return
    }
}
const suggestSubject = () => {
  const b = text("body")
  const who = tagNames().includes("Company") ? " for {{Company}}" : ""
  el("subject").innerHTML = rich(/invite|event|webinar|join us/i.test(b) ? "You are invited" : /invoice|payment|overdue/i.test(b) ? `Invoice reminder${who}` : /\bidea|help you/i.test(b) ? `An idea${who}` : "A quick question")
  typed()
}
export const issues = () => {
  const b = text("body")
  const s = text("subject")
  const out: { text: string; label: string; fix: () => void }[] = []
  const focus = () => el("subject").focus()
  if (!s) out.push({ text: "The subject is empty", label: "Suggest one", fix: suggestSubject })
  const first = el("body")?.firstElementChild || el("body")
  if (greeting.test(b) && !first.querySelector(".tag") && tagNames().includes("First name")) out.push({ text: "The greeting has no name", label: "Add name", fix: addName })
  if (s.length > 5 && /\p{Lu}/u.test(s) && s === s.toUpperCase()) out.push({ text: "The subject is in capital letters", label: "Edit", fix: focus })
  const m = (s + " " + b).match(RISK)
  if (m) out.push({ text: `“${m[0]}” can send the email to spam`, label: "Show", fix: showRisk })
  if (s.length > 60) out.push({ text: "The subject is long and will be cut off on phones", label: "Edit", fix: focus })
  return out
}
/** The setting works here and now: the line appears in the email, and the message says so when the email is off the screen. */
export const toggleUnsub = () => {
  set({ unsub: !S.unsub })
  notify(S.unsub ? "Unsubscribe line added to the end of the email" : "Unsubscribe line removed", { top: true })
}
export type Check = { id: string; title: string; note?: string; label: string; fix: () => void; other?: { label: string; fix: () => void } }
/** What is worth finishing before sending. The words follow the deliverability check and the row problems of the product's preview.
    `show` opens the email of one person. */
export const checks = (show: (index: number) => void): Check[] => {
  const out: Check[] = []
  /** Back to the email, to the place that has to be changed. */
  const edit = (then: () => void) => () => {
    win({ prev: false })
    setTimeout(then, 250)
  }
  if (!S.unsub && !el("body").querySelector('a[href="#unsubscribe"]')) out.push({ id: "unsub", title: "No unsubscribe link", note: "A link means fewer spam complaints, and bulk senders must have one.", label: "Add link", fix: () => set({ unsub: true }) })
  // A person without a value gets a gap in the text.
  for (const t of usedTags()) {
    const empty = good().flatMap((c, i) => (view(c)[t] ? [] : [i]))
    if (empty.length) out.push({ id: "empty-" + t, title: `${t} is empty for ${plural(empty.length, "person", "people")}`, note: "They will see a gap in the text.", label: "Show email", fix: () => show(empty[0]) })
  }
  for (const x of issues()) out.push({ id: x.text, title: x.text, label: x.label, fix: x.label === "Add name" ? x.fix : edit(x.fix) })
  if (bad().length) out.push({ id: "bad", title: plural(bad().length, "wrong address", "wrong addresses"), note: "Correct them or remove them from the list.", label: "Fix", fix: fixAddresses, other: { label: "Remove", fix: removeBad } })
  if (S.fus.length && !pro()) out.push({ id: "fu", title: `${plural(S.fus.length, "follow-up", "follow-ups")} will not go out`, note: "They are part of the Professional plan.", label: "See what it gives", fix: () => needs("followups") })
  return out
}
/** The tags the email uses, without the ones AI writes. */
const usedTags = () => [...new Set([...document.querySelectorAll<HTMLElement>(`#subject .tag:not(.ai), #body .tag:not(.ai)${S.ab ? ", #subjectB .tag:not(.ai)" : ""}`)].map((t) => t.dataset.t!))]
/** What is missing in the email of one person. */
export const gaps = (c: Contact) => usedTags().filter((t) => !view(c)[t])
export const emptyFollowUp = () => S.fus.findIndex((f) => !f.html.replace(/<[^>]*>|&nbsp;/g, "").trim())
export const missing = () => [!good().length && "recipients", !text("subject") && "a subject", !text("body") && "the email text", S.files.some((f) => f.state === "uploading" || f.state === "processing") && "the upload to finish", pro() && emptyFollowUp() > -1 && "the follow-up text"].filter(Boolean) as string[]

/** A short tip next to the thing it is about. `at` gives the words in the email or the element it points to. */
export type Tip = { id: string; text: string; label: string; run: () => void; at: () => Range | Element | null; tag?: boolean }
const COMPANY = /\byour (company|business|organi[sz]ation)\b/i
const find = (re: RegExp) => {
  for (const t of texts(el("body"))) {
    const m = !t.parentElement?.closest(".tag") && t.data.match(re)
    if (!m) continue
    const r = document.createRange()
    r.setStart(t, m.index!)
    r.setEnd(t, m.index! + m[0].length)
    return r
  }
  return null
}
const useCompany = () => {
  const r = find(COMPANY)
  if (!r) return
  const h = document.createElement("template")
  h.innerHTML = badge("Company")
  r.deleteContents()
  r.insertNode(h.content)
  up()
}
/** A tooltip that shows by itself after an action. */
export type Hint = { id: "drag" | "ai"; text: string; at: () => HTMLElement | null; next?: () => void }
/** What the person has already done themselves is not explained again. */
const learned = new Set<Hint["id"]>()
const hint = (h: Hint): void => {
  if (learned.has(h.id)) return h.next?.()
  if (W.hint && W.hint.id !== h.id) return void (W.hint.next = () => hint(h))
  win({ hint: h, hintSeen: h.id === "drag" })
}
export const endHint = (done?: Hint["id"]) => {
  if (done) learned.add(done)
  const h = W.hint
  if (!h || (done && h.id !== done)) return
  win({ hint: null })
  // A tag that is being moved should not get the next hint under it.
  if (h.next) setTimeout(h.next, done ? 1500 : 0)
}
const hintDrag = (tag: HTMLElement | null, text: string, next?: () => void) => (tag ? hint({ id: "drag", text, at: () => tag, next }) : next?.())
/** When the block is closed, what stands in it does not matter. */
const hintAi = () => !S.busy && (S.hide || (!S.ask && !S.vars.length)) && hint({ id: "ai", text: S.hide ? "Enhance your email or make it personal" : "Let AI enhance your email", at: () => document.querySelector(S.hide ? '[data-t="ai"]' : '[data-enhance="improve"]') })
const firstTag = () => el("body").querySelector<HTMLElement>(".tag")

/** One tip at a time, only when the person has stopped typing and the assistant is not in the middle of something. */
export const tip = (): Tip | null => {
  if ((W.hint && W.hintSeen) || W.typing || !S.wrote || S.busy || (!S.hide && (S.ask || S.vars.length))) return null
  const b = text("body")
  if (b.length <= 50) return null
  const first = el("body").firstElementChild || el("body")
  const has = (t: string) => tagNames().includes(t)
  const all: (Tip | false)[] = [
    greeting.test(b) && !first.querySelector(".tag") && has("First name") && { id: "name", tag: true, text: "Greet everyone by name", label: "Add name", run: addName, at: () => find(greeting) },
    COMPANY.test(b) && has("Company") && { id: "company", tag: true, text: "Name the company here", label: "Use company", run: useCompany, at: () => find(COMPANY) },
    RISK.test(b) && { id: "risk", text: "This can send the email to spam", label: "Rephrase", run: () => void enhance("safe"), at: () => find(RISK) },
    !text("subject") && { id: "subject", text: "The subject is empty", label: "Suggest one", run: () => void enhance("subject"), at: () => el("subject") },
    !S.list && { id: "list", text: "The email is ready. Who gets it?", label: "Add recipients", run: toRecipients, at: () => document.querySelector("#b-to [data-deck-field]") },
    good().length > 1 && !S.ai && { id: "ai", text: `Add a personal line for all ${fmt(good().length)}`, label: "Personalize", run: askAi, at: () => (first === el("body") ? null : first) },
    !!S.list && !S.fus.length && { id: "fu", text: "Not everyone replies the first time", label: "Add a reminder", run: () => needs("followups", () => addFollowUp(reminder())), at: () => document.querySelector("#b-fu [data-slot=card-title]") },
  ]
  return all.find((t): t is Tip => !!t && !S.skip["tip-" + t.id]) || null
}
/** Opens the list right in the To field. */
export const toRecipients = () => {
  const field = document.querySelector<HTMLInputElement>("#b-to input")
  field?.scrollIntoView({ block: "center" })
  field?.click()
}

/* actions */
export const set = (p: Partial<typeof S>) => {
  Object.assign(S, p)
  up()
}
export const win = (p: Partial<typeof W>) => {
  Object.assign(W, p)
  if (p.prev || p.drive || p.send) toast.dismiss()
  up()
}
const closeAll = () => Object.assign(W, { focus: "", recTab: "", rec: false, recNext: null, recBack: false, tpl: false, prev: false, prevAll: false, drive: false, send: false, save: false, rows: false, buy: "", after: null, hint: null })
const top = () => document.getElementById("scroll")?.scrollTo(0, 0)
export const go = (page: typeof W.page) => {
  if (page === "campaign" && S.sent) return reset(true)
  toast.dismiss()
  // The menu leaves what was started from a paid feature, only the way back keeps it.
  closeAll()
  win({ page, open: 0 })
  top()
}
let scrolled = 0
/** The plans. With a feature its line is highlighted, and after the purchase the person goes on from the same place. */
export const plans = (focus: "" | FeatureKey = "") => {
  toast.dismiss()
  scrolled = document.getElementById("scroll")?.scrollTop || 0
  win({ page: "pricing", focus, buy: "", hint: null, after: focus ? W.after : null })
  top()
}
export const backFromPlans = () => {
  win({ page: "campaign", focus: "", after: null })
  requestAnimationFrame(() => document.getElementById("scroll")?.scrollTo(0, scrolled))
}
/** An empty campaign. With `keep` the account stays as it is: the plan, the templates and what was sent before. */
export const reset = (keep = false) => {
  const { plan, period, seats, mine, past } = S
  S = Object.assign(fresh(), keep ? { plan, period, seats, mine, past, sig: plan === "Free" } : { past: [] })
  closeAll()
  W.page = "campaign"
  range = before = null
  for (const id in S.html) if (el(id)) el(id).innerHTML = ""
  toast.dismiss()
  up()
  top()
}
/** Runs `cb` if the feature is open, otherwise shows what it gives and runs `cb` after the purchase. */
export const needs = (key: FeatureKey, cb: () => void = () => {}) => {
  const { plan } = FEATURES[key]
  if (plan && has(plan)) cb()
  else win({ buy: key, after: cb })
}
// The bottom of the screen has Send and its menu, so purchases are confirmed at the top.
const bought = (message: string, text?: string) => notify(message, { text, variant: "success", top: true })
export const setPlan = (plan: Plan) => {
  Object.assign(S, { plan, pay: "free", sig: false })
  up()
}
/** Seats are added to a paid subscription. Everyone has the plan of its owner. */
export const setSeats = (seats: number) => {
  const more = seats - S.seats
  S.seats = seats
  up()
  bought(more > 0 ? `${more} team ${more === 1 ? "seat is" : "seats are"} added` : "Your seats are updated", "In the product you now add people by email.")
}
export const buyPlan = (plan: Plan, period: "year" | "month" = "year", seats = S.seats) => {
  const need = W.focus && FEATURES[W.focus].plan
  const cb = W.after
  Object.assign(S, { period, seats })
  setPlan(plan)
  if (need) {
    backFromPlans()
    if (has(need)) cb?.()
  }
  bought(seats ? `${plan} is on for ${seats + 1} people` : `${plan} is on`, need && has(need) ? "You are back where you stopped." : undefined)
}
/** A paid feature leads to the plans, a one-time payment is made at once. */
export const buy = () => {
  if (!W.buy) return
  const f = FEATURES[W.buy]
  if (f.plan) return plans(W.buy)
  const cb = W.after
  Object.assign(W, { buy: "", after: null })
  cb?.()
  up()
  bought(f.done || "Done")
}
export const finish = () => {
  toast.dismiss()
  closeAll()
  S.sent = S.when === "now" ? today() : good().length
  S.past.unshift({ id: Date.now(), name: S.name !== NAME ? S.name : text("subject"), src: S.src, total: S.sent, at: Date.now(), when: S.when, starts: S.when === "auto" ? `${S.from} to ${S.to}` : S.when === "sched" ? S.date : new Date().toISOString(), fus: S.fus, people: good().slice(0, S.sent).map((c) => ({ name: [c["First name"], c["Last name"]].filter(Boolean).join(" "), email: c.Email })), subject: text("subject"), opens: S.opens, clicks: S.clicks, unsub: S.unsub, paused: 0 })
  up()
  top()
}
/** Emails go out one after another, not all at once. The speed is an example. */
const PACE = 20_000
/** How long the campaign has been going, without the time on pause. */
const going = (c: Past) => (c.when === "now" ? (c.paused || Date.now()) - c.at : -1)
export const sentOf = (c: Past) => (c.when === "now" ? Math.min(c.total, 1 + Math.floor(going(c) / PACE)) : 0)
/** What happened to one email. Opens and clicks are examples, and they come some time after the email. */
export const statusOf = (c: Past, i: number): "Queued" | "Sent" | "Opened" | "Clicked" => {
  if (i >= sentOf(c)) return "Queued"
  const since = c.when === "now" ? going(c) / PACE - i : 0
  const luck = (i * 37 + 11) % 100
  if (!c.opens || luck >= 46 || since < 1 + (luck % 5)) return "Sent"
  return c.clicks && luck < 14 && since > 8 ? "Clicked" : "Opened"
}
export const openCampaign = (open: number) => {
  win({ open })
  top()
}
export const togglePause = (c: Past) => {
  if (c.paused) c.at += Date.now() - c.paused
  c.paused = c.paused ? 0 : Date.now()
  up()
  notify(c.paused ? "Campaign paused" : "Campaign resumed", { top: true })
}
export const send = () => {
  if (!over() || S.once || S.pay === "free") return finish()
  if (S.pay === "plan") return needs("limit", finish)
  needs("once", () => {
    S.once = true
    finish()
  })
}
export const setList = (list: Contact[], cols: string[], map: Record<string, string>, src: string, picks = ["own"]) => {
  Object.assign(S, { list, picks, cols, src, map: Object.fromEntries(Object.entries(map).filter(([, v]) => v)), once: false })
  S.pay = good().length > cap() ? "once" : "free"
  const next = W.rec && good().length ? W.recNext : null
  const back = W.recBack && good().length > 0
  Object.assign(W, { rec: false, recNext: null, recBack: false, prev: back })
  up()
  next?.()
}
/** Corrections in the list of the campaign are kept at once, so they are there whichever way the person leaves the window. */
export const saveRows = (rows: Contact[], map: Record<string, string>, fixes: Record<string, string | null>) => {
  const mail = map.Email
  S.list = rows.length ? rows.map((c) => ({ ...c, [mail]: (c[mail] || "").trim(), Email: (c[mail] || "").trim() })) : null
  if (!S.list) S.picks = []
  Object.assign(S.fixed, fixes)
  if (!S.once) S.pay = good().length <= cap() ? "free" : S.pay === "free" ? "once" : S.pay
  S.saved = false
  up()
}
/** A ready list is read again when another one is added to it. What was corrected by hand stays corrected. */
export const withFixes = (rows: Contact[]) =>
  rows.flatMap((c) => {
    let mail: string | null = c.Email
    const seen = new Set<string>()
    while (mail !== null && mail in S.fixed && !seen.has(mail)) {
      seen.add(mail)
      mail = S.fixed[mail]
    }
    return mail === null ? [] : [{ ...c, Email: mail }]
  })
export const removeBad = () => {
  const { list, picks, pay } = S
  const fixed = { ...S.fixed }
  const gone = bad()
  saveRows(good(), { Email: S.map.Email || "Email" }, Object.fromEntries(gone.map((c) => [c.Email, null])))
  notify(gone.length === 1 ? "The wrong address is removed" : `${gone.length} wrong addresses are removed`, { top: true, undo: () => set({ list, picks, pay, fixed }) })
}
/** From the preview to the wrong addresses. Closing the contacts brings the person back to the preview. */
export const fixAddresses = () => {
  win({ prev: false })
  setTimeout(() => win({ rec: true, recNext: null, recBack: true }), 250)
}
export const closeRec = () => win({ rec: false, recNext: null, recTab: "", recBack: false, prev: W.recBack && good().length > 0 })
export const dropList = () => {
  const { list, src, cols, map, picks } = S
  S.skip.list = false
  set({ list: null, picks: [] })
  notify("List removed", { undo: () => set({ list, src, cols, map, picks }) })
}
/** Hides the assistant or brings it back as it was. */
export const toggleAi = () => {
  if (!S.hide) {
    stopAi()
    if (W.hint?.id === "ai") W.hint = null
    set({ hide: true })
    if (S.wrote) hintAi()
    // The button is redrawn with the metal ring and takes the focus only when the ring is ready.
    return void setTimeout(() => document.activeElement === document.body && document.querySelector<HTMLElement>('[data-t="ai"]')?.focus({ preventScroll: true }), 300)
  }
  // The person has found the way back to AI, so it is not explained again.
  endHint("ai")
  set({ hide: false })
  requestAnimationFrame(() => (document.getElementById("own")?.focus({ preventScroll: true }), document.getElementById("assistant")?.scrollIntoView({ block: "nearest", behavior: "smooth" })))
}
/** Opens the form for the personal text. */
export const askAi = () => {
  Object.assign(S, blank())
  set({ ask: "each", vars: [], at: 0, hide: false })
  requestAnimationFrame(() => document.getElementById("ai-ask")?.focus({ preventScroll: true }))
}
/* ready changes to the text, for when live AI is not available */
const add = (b: HTMLElement, x: string) => b.insertAdjacentHTML("beforeend", `<p>${x}</p>`)
const polish = (b: HTMLElement) => {
  let first = true
  for (const t of texts(b)) {
    if (first && t.data.trim()) {
      t.data = t.data.replace(/^\s*(hi|hello|hey|dear)\b/i, S.tone === "Formal" ? "Dear" : "Hi")
      first = false
    }
    t.data = t.data.replace(/!{2,}/g, "!")
    if (S.tone === "Formal") t.data = t.data.replace(/!/g, ".")
  }
  if (!b.textContent!.includes("?")) add(b, "Could you reply when you have a minute?")
  if (!texts(b).some((t) => /\bAlex\b/.test(t.data))) add(b, (S.tone === "Friendly" ? "Have a great day,<br>" : S.tone === "Formal" ? "Kind regards,<br>" : "") + "Alex")
}
const FILLER = /(I hope (your week is going well|this (message|email) finds you well|you are (doing )?well)[.!]\s*|\b(just|really|very) )/gi
const trim = (b: HTMLElement) => texts(b).forEach((t) => (t.data = t.data.replace(FILLER, "")))
/** The paragraphs between the greeting and the sign-off. */
const middle = (b: HTMLElement) => {
  const ps = [...b.children].filter((p) => p.textContent!.trim())
  return ps.slice(greeting.test(ps[0]?.textContent || "") ? 1 : 0, /\bAlex\b/.test(ps.at(-1)?.textContent || "") ? -1 : undefined)
}
const opening = (b: HTMLElement, x: string) => {
  trim(b)
  const p = middle(b)[0]
  if (p) p.insertAdjacentHTML("afterbegin", rich(x) + " ")
  else add(b, rich(x))
}
const ending = (b: HTMLElement, x: string) => {
  const m = middle(b)
  const old = m.filter((p) => p.textContent!.includes("?")).pop()
  if (old && m.length > 1) old.innerHTML = x
  else if (m.length) m.at(-1)!.insertAdjacentHTML("afterend", `<p>${x}</p>`)
  else add(b, x)
}
const SAFE: [RegExp, string][] = [[/free money/gi, "savings"], [/guaranteed/gi, "reliable"], [/act now/gi, "reply when it suits you"], [/100% free/gi, "at no cost"], [/winner/gi, "great fit"], [/urgent/gi, "important"], [/click here/gi, "see the details"], [/risk[- ]free/gi, "easy to try"], [/cheap/gi, "affordable"], [/!{2,}/g, "!"], [/\${2,}/g, "$"]]
const calm = (b: HTMLElement) => texts(b).forEach((t) => SAFE.forEach(([a, z]) => (t.data = t.data.replace(a, z))))
const shorten = (b: HTMLElement) =>
  middle(b).forEach((p) => {
    const s = p.children.length ? [] : p.textContent!.split(/(?<=[.?!])\s+/)
    if (s.length > 1) p.textContent = p.textContent!.includes("?") ? s.find((x) => x.includes("?"))! : s[0]
  })
const who = () => (tagNames().includes("Company") ? "{{Company}}" : "you")

type Change = (b: HTMLElement) => void
/** What AI can do with a text that is already there. `make` holds the ready versions. */
export const ENHANCE: Record<string, { label: string; ask: string; make: () => Change[] }> = {
  improve: {
    label: "Enhance email",
    ask: "make the greeting, wording and ending clearer and easier to read",
    make: () => [polish, (b) => (trim(b), polish(b), ending(b, "Does this sound useful to you?")), (b) => (polish(b), opening(b, `I have one thing for ${who()} and will keep it short.`)), (b) => (trim(b), ending(b, "Shall I tell you more?")), (b) => ending(b, "Is this something you would like to talk about?")],
  },
  shorter: {
    label: "Shorter",
    ask: "make it noticeably shorter, keep only what matters",
    make: () => [
      (b) => (trim(b), shorten(b)),
      (b) => (trim(b), shorten(b), ending(b, "Interested?")),
      (b) => {
        trim(b)
        shorten(b)
        const m = middle(b)
        m.slice(1, -1).forEach((p) => p.remove())
      },
      (b) => (trim(b), shorten(b), ending(b, "Shall I send you the details?")),
    ],
  },
  opening: {
    label: "Stronger opening",
    ask: "rewrite only the first sentences after the greeting, so that they catch attention",
    make: () => [`I have one idea for ${who()}.`, "I will be brief, this takes a minute to read.", `I was thinking about ${who()} this week.`].map((x) => (b) => opening(b, x)),
  },
  ending: {
    label: "Clear next step",
    ask: "rewrite only the ending, so that it is clear what to do next and easy to answer",
    make: () => ["Would a 15-minute call this week work for you?", "Shall I send you the details? A simple yes is enough.", "Who is the best person to talk to about this?"].map((x) => (b) => ending(b, x)),
  },
  safe: { label: "Avoid spam words", ask: "replace words that spam filters dislike", make: () => [calm] },
  subject: { label: "Write a subject", ask: "", make: () => [] },
}
/** Only what makes sense for this text: a subject if there is none, spam words if there are some. */
/** Enhance email always stands first. */
export const enhancers = () => Object.keys(ENHANCE).filter((k) => (k === "subject" ? !text("subject") : k === "safe" ? RISK.test(text("body")) : true))
const same = (html: string) => Object.assign(document.createElement("div"), { innerHTML: html }).textContent!.replace(/\s+/g, " ").trim()
const ready = (action: string): Variant[] => {
  if (action === "subject") {
    const co = tagNames().includes("Company")
    return ["A quick question", co ? "An idea for {{Company}}" : "An idea for you", tagNames().includes("First name") ? "{{First name}}, do you have a minute?" : "Do you have a minute?"].map((s) => ({ subject: rich(s) }))
  }
  const seen = new Set([same(el("body").innerHTML)])
  return ENHANCE[action].make().flatMap((change) => {
    if (seen.size > 3) return []
    const b = document.createElement("div")
    b.innerHTML = el("body").innerHTML
    change(b)
    const k = same(b.innerHTML)
    return seen.has(k) ? [] : (seen.add(k), [{ body: b.innerHTML }])
  })
}

/* live AI, with ready examples when it is not available */
type Sample = { json: (input: string, o: { signal: AbortSignal; cache: boolean }) => Promise<unknown> }
const sample: Promise<Sample | null> = Promise.resolve((window as any).claude?.use?.("sample")).catch(() => null)
const wait = <T,>(ms: number, v: T) => new Promise<T>((f) => setTimeout(() => f(v), ms))
const claude = async (prompt: string): Promise<any> => {
  const ask = await Promise.race([sample, wait(3000, null)])
  if (!ask) return null
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 45000)
  try {
    return await ask.json(prompt, { signal: stop.signal, cache: false })
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
let run = 0
/** Shows that AI is working. Returns null if it was stopped or the draft was closed. */
const work = async <T,>(busy: "write" | "each", job: Promise<T>): Promise<{ r: T } | null> => {
  const me = ++run
  const draft = S
  toast.dismiss()
  set({ busy })
  const [r] = await Promise.all([job, wait(1400, null)])
  if (me !== run || draft !== S) return null
  S.busy = ""
  return { r }
}
export const stopAi = () => {
  run++
  set({ busy: "" })
}

const isText = (x: unknown): x is string => typeof x === "string" && !!x.trim()
const para = (s: string) => `<p>${rich(esc(s.trim())).replace(/\n/g, "<br>")}</p>`
const columns = () => tagNames().filter((t) => !/mail/i.test(t))
const three = (r: any) => (Array.isArray(r?.variants) ? r.variants.slice(0, 3) : [])
/** The person chooses one of these. */
const offer = (vars: Variant[], example: boolean) => {
  if (!vars.length) return void (up(), notify("This part is already good", { text: "Try another action or say what to change." }))
  set({ vars, at: 0, example })
}
export const takeVariant = () => {
  const v = S.vars[S.at]
  if (!v) return
  S.own = ""
  setMail(v.subject ?? el("subject").innerHTML, v.body ?? el("body").innerHTML, "Text added to the email", v.body ? true : S.byAi)
}
/** A ready topic gives the example text at once. Own words go to live AI. */
export const write = async (goal = "") => {
  const own = S.own.trim()
  S.last = { goal, action: "" }
  const live = goal
    ? null
    : claude(`Write a short email that one person sends to many recipients. Give three clearly different versions.
What it is about: ${JSON.stringify(own)}
Tone: ${S.tone}. Sender: Alex Morgan.
You may use these placeholders exactly as written: ${columns().map((t) => `{{${t}}}`).join(", ")}. Greet by first name if there is one. Invent no facts. At most 90 words each. Write in the language of the request.
Return JSON: {"variants": [{"subject": "...", "paragraphs": ["greeting", "...", "sign-off"]}, {...}, {...}]}`)
  const done = await work("write", Promise.resolve(live))
  if (!done) return
  const good = three(done.r).filter((v: any) => isText(v?.subject) && Array.isArray(v.paragraphs) && v.paragraphs.length && v.paragraphs.every(isText))
  if (good.length) return offer(good.map((v: any) => ({ subject: rich(esc(v.subject)), body: v.paragraphs.map(para).join("") })), false)
  // Without live AI, the closest ready topic is shown instead of the person's own words.
  const near = /invit|event|webinar|meet/i.test(own) ? 1 : /pay|invoice|overdue/i.test(own) ? 2 : /news|launch|updat|new /i.test(own) ? 3 : 0
  const g = goal || Object.keys(GOALS)[near]
  const all = [0, ...MORE[g].map((_, i) => i + 1)].map((n) => draft(g, S.tone, n))
  offer(all.map((d) => ({ subject: rich(d.subject), body: d.ps.map((p) => `<p>${rich(p)}</p>`).join("") })), !goal)
}
/** The paragraphs with tags as {{names}}, or null if the email has formatting that plain text would lose. */
const plain = () => {
  const d = el("body").cloneNode(true) as HTMLElement
  d.querySelectorAll<HTMLElement>(".tag").forEach((t) => t.replaceWith(`{{${t.textContent}}}`))
  d.querySelectorAll("br").forEach((b) => b.replaceWith("\n"))
  const ps = [...d.childNodes]
  if (ps.some((p) => p instanceof Element && (!/^(P|DIV)$/.test(p.tagName) || p.children.length))) return null
  return ps.map((p) => p.textContent!.trim()).filter(Boolean)
}
/** Changes the text that is already there. Without an action it follows the person's own words. */
export const enhance = async (action = "") => {
  endHint("ai")
  const own = S.own.trim()
  const ps = plain()
  S.last = { goal: "", action }
  S.vars = []
  S.hide = false
  const live =
    action === "subject"
      ? claude(`Write three clearly different subject lines for this email, at most 50 characters each, in its language. Invent no facts.
You may use these placeholders exactly as written: ${columns().map((t) => `{{${t}}}`).join(", ")}
Email: ${JSON.stringify(ps || text("body"))}
Return JSON: {"variants": ["...", "...", "..."]}`)
      : ps
        ? claude(`Improve this email. Give three clearly different versions. Keep its meaning, facts, language and every {{placeholder}} exactly as written.
What to change: ${JSON.stringify(action ? ENHANCE[action].ask : own || ENHANCE.improve.ask)}
Tone: ${S.tone}
Email paragraphs: ${JSON.stringify(ps)}
Return JSON: {"variants": [["paragraph", "..."], ["..."], ["..."]]}`)
        : null
  const start = el("body").innerHTML
  const res = await work("write", Promise.resolve(live))
  if (!res) return
  // The text was changed by hand in the meantime: that version is newer.
  if (el("body").innerHTML !== start) return void (up(), notify("The email changed while AI was working", { text: "Start it again for the new text." }))
  const tags = ps?.join(" ").match(/\{\{.+?\}\}/g) || []
  const vars: Variant[] =
    action === "subject"
      ? three(res.r).filter(isText).map((s: string) => ({ subject: rich(esc(s.trim())) }))
      : three(res.r)
          .filter((v: unknown) => Array.isArray(v) && v.length && v.every(isText) && tags.every((t) => v.join(" ").includes(t)))
          .map((v: string[]) => ({ body: v.map(para).join("") }))
  offer(vars.length ? vars : ready(action || "improve"), !vars.length)
}
export const again = () => (S.last.action || S.wrote ? enhance(S.last.action) : write(S.last.goal))
let ids = 0
export const reminder = () => `<p>Hi ${badge("First name")},</p><p>Just checking that you saw my last email. Is this something you would like to talk about?</p><p>Alex</p>`
export const addFollowUp = (html = "") => {
  S.fus.push({ id: Date.now() + ids++, rev: 0, days: 3, who: "did not reply", html })
  up()
  if (!html)
    requestAnimationFrame(() => {
      const e = document.querySelector<HTMLElement>(`[data-fu="${S.fus.length - 1}"]`)
      e?.focus({ preventScroll: true })
      e?.scrollIntoView({ block: "center", behavior: "smooth" })
    })
}
export const fillFollowUp = (i: number, html: string) => {
  S.fus[i].html = html
  S.fus[i].rev++
  up()
}
export const dropFollowUp = (i: number) => {
  S.fus.splice(i, 1)
  S.skip.fu = true
  up()
}
/* AI text for each person: described in plain words, written from the person's row */
export const aiPeople = () => (good().length ? good() : people(3)).slice(0, 3)
/** The same rules as in the product. */
export const nameError = () => {
  const n = S.aiName.trim()
  if (!n) return ""
  if (!/^[\p{L}\p{N} _-]{1,40}$/u.test(n)) return "Use letters, digits, spaces, _ or -"
  if (tagNames().some((t) => t.toLowerCase() === n.toLowerCase())) return "A column already has this name"
  return S.fields.some((f) => f.id !== S.aiId && f.name.toLowerCase() === n.toLowerCase()) ? "This name is already used" : ""
}
export const writeAi = async () => {
  if (!S.aiAsk.trim() || nameError() || S.busy) return
  const rows = aiPeople().map((c) => Object.fromEntries(Object.entries(view(c)).filter(([k, v]) => v && !okMail(v) && !/mail/i.test(k))))
  const res = await work(
    "each",
    claude(`You write one short piece of text inside an email, separately for each recipient.
What the sender wants (names in braces are columns): ${JSON.stringify(S.aiAsk)}
Tone: ${S.aiTone}
The email around it: ${JSON.stringify(text("body").slice(0, 1500))}
Recipients: ${JSON.stringify(rows)}
Rules: use only facts from the recipient's row, invent nothing. At most 40 words. No greeting, no sign-off, plain text. Write in the language of the email, or of the request if the email is empty.
Return JSON: {"lines": ["one text per recipient, same order"], "pattern": "the same text for any other recipient, with exact column names in braces, such as {Company}"}`)
  )
  if (!res) return
  const r = res.r
  const ok = r && Array.isArray(r.lines) && r.lines.length === rows.length && r.lines.every(isText)
  const f = { ask: S.aiAsk, tone: S.aiTone, lines: {}, pattern: ok && isText(r.pattern) ? r.pattern : "" }
  set({
    at: 0,
    aiState: ok ? "live" : "example",
    aiPattern: f.pattern,
    aiLines: Object.fromEntries(aiPeople().map((c, i) => [c.Email, ok ? r.lines[i].trim() : line(view(c), f)])),
  })
}
/** The whole email of one person with the personal text that is open in the assistant, also before it is inserted. */
export const letterOf = (c: Contact) => {
  const d = document.createElement("div")
  d.innerHTML = el("body").innerHTML
  const own = `<mark>${esc(line(view(c)))}</mark>`
  const mine = d.querySelectorAll(`.tag[data-ai="${S.aiId}"]`)
  if (mine.length) mine.forEach((t) => (t.outerHTML = own))
  else if (d.firstElementChild && d.textContent!.trim()) d.firstElementChild.insertAdjacentHTML("afterend", `<p>${own}</p>`)
  else d.innerHTML = `<p>${own}</p>`
  return fill(d.innerHTML, c)
}
/** Adds the tag to the email, or saves the changes of one that is already there. */
export const insertAi = () => {
  const b = el("body")
  const old = S.fields.find((f) => f.id === S.aiId)
  let name = S.aiName.trim() || "Icebreaker"
  for (let i = 2; !S.aiName.trim() && S.fields.some((f) => f !== old && f.name === name); i++) name = `Icebreaker ${i}`
  const f: Field = { id: old?.id || Date.now(), name, ask: S.aiAsk, tone: S.aiTone, lines: S.aiLines, pattern: S.aiPattern }
  S.fields = [...S.fields.filter((x) => x !== old), f]
  W.rows = false
  Object.assign(S, blank(), { ask: "", ai: true })
  const mine = document.querySelectorAll<HTMLElement>(`.ed .tag[data-ai="${f.id}"]`)
  mine.forEach((t) => (t.textContent = f.name))
  if (!mine.length) {
    const p = document.createElement("p")
    p.innerHTML = aiBadge(f)
    if (!text("body")) b.innerHTML = ""
    const last = [...b.children].filter((x) => x.querySelector(".tag.ai")).pop() || b.firstElementChild
    if (last) last.after(p)
    else b.append(p)
  }
  typed()
  notify(old ? "Personal text updated" : "Personal text added", { text: old ? undefined : "Drag the tag to move it, click it to change.", variant: "success" })
}
export const removeAi = () => {
  document.querySelectorAll<HTMLElement>(`.ed .tag[data-ai="${S.aiId}"]`).forEach((t) => {
    const p = t.closest("p")
    t.remove()
    if (p && !p.textContent!.trim()) p.remove()
  })
  S.fields = S.fields.filter((f) => f.id !== S.aiId)
  Object.assign(S, blank(), { ask: "", ai: S.fields.length > 0 })
  S.skip.ai = true
  typed()
}
document.addEventListener("click", (e) => {
  const id = (e.target as Element).closest?.<HTMLElement>(".ed .tag.ai")?.dataset.ai
  const f = S.fields.find((x) => String(x.id) === id)
  if (f) set({ ask: "each", vars: [], at: 0, hide: false, aiId: f.id, aiName: f.name, aiAsk: f.ask, aiTone: f.tone, aiLines: f.lines, aiPattern: f.pattern, aiState: "live" })
})
export const allTemplates = () => [...S.mine, ...TEMPLATES]
export const applyTemplate = (t: Template) => setMail(t.ps ? rich(t.subject) : t.subject, paras(t), "Template inserted")
export const saveDraft = () => {
  set({ saved: true })
  notify("Draft saved", { variant: "success", text: "Find it in Campaigns and finish it later." })
}
export const saveTemplate = () => {
  if (!text("body")) return
  S.mine.unshift({ name: text("subject") || "My template", task: "mine", subject: el("subject").innerHTML, html: el("body").innerHTML })
  up()
  notify("Saved to My templates", { variant: "success" })
}

/* keep the draft when the page updates */
type Hot = { snapshot?: (f: () => unknown) => void; ready?: (f: (d: any) => void) => void; data?: any }
const hot = (window as any).claude?.hot as Hot | undefined
/* On its own site the plans have an address of their own, everything else lives at the first one.
   The artifact is one file without addresses, so there nothing changes. */
const HOME = document.querySelector<HTMLMetaElement>('meta[name="site-home"]')?.content
const home = HOME && new URL(HOME, location.href).href
const onPlans = () => /\/pricing\/?$/.test(location.pathname)
if (home && onPlans()) W.page = "pricing"
function address() {
  if (!home) return
  const plansOpen = W.page === "pricing"
  document.title = plansOpen ? "Pricing, Email Marketing" : W.page === "campaigns" ? "Campaigns, Email Marketing" : "New campaign, Email Marketing"
  if (plansOpen !== onPlans()) history.pushState(null, "", plansOpen ? `${home}pricing/` : home)
}
if (home)
  addEventListener("popstate", () => {
    // The buttons of the browser move between the plans and the last place of the prototype.
    closeAll()
    win({ page: onPlans() ? "pricing" : "campaign" })
    top()
  })
export const boot = () => {
  const start = (d: any) => {
    if (d?.S) {
      S = { ...fresh(), ...d.S }
      S.busy = ""
      S.vars = []
      S.files = S.files.map((f) => (f.state === "error" ? f : { ...f, state: "done" }))
      for (const id in S.html) el(id).innerHTML = S.html[id]
    }
    up()
  }
  hot?.snapshot?.(() => {
    for (const id in S.html) S.html[id] = el(id).innerHTML
    return { S }
  })
  if (hot?.ready) hot.ready(start)
  else start(hot?.data)
}
