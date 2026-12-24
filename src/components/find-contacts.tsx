import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CircleCheckIcon, LoaderIcon, PlusIcon, SearchIcon, UsersIcon, XIcon } from "@/components/icons"

import { Block, Strip } from "@/components/block"
import { Choice, Pick } from "@/components/common"
import { DeckList, DeckRow } from "@/components/deck"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/uistacks/input"
import { Switch } from "@/components/uistacks/switch"
import { fmt, people, type Contact } from "@/lib/data"

/* The steps, texts, price and limits are those of Find new contacts in the product:
   https://documentation.merge.email/web-app/contacts#find-new-contacts
   There is no database here, so the counts are examples worked out from the shares below. */
const PRICE = 0.09
const MIN = 6
const MAX = 2000
const short = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n)
const money = (n: number) => "$" + (n * PRICE).toFixed(2)

type Key = "title" | "keyword" | "industry" | "size" | "seniority" | "department" | "country" | "city"
type Out = "title" | "keyword" | "industry" | "company"
type Filters = Record<Key, string[]>
type Without = Record<Out, string[]>
const EMPTY: Filters = { title: [], keyword: [], industry: [], size: [], seniority: [], department: [], country: [], city: [] }
const NOBODY: Without = { title: [], keyword: [], industry: [], company: [] }
/** What part of all people has the value. The keys are also what a field suggests, the most common first. */
const SHARES: Record<Key, Record<string, number>> = {
  title: {
    CEO: 0.02, Founder: 0.018, "Co-founder": 0.009, Owner: 0.016, "Marketing Manager": 0.012, "Sales Manager": 0.014, "Head of Marketing": 0.006, "Head of Sales": 0.007, "Head of Growth": 0.002, "Head of Product": 0.003, "Head of People": 0.002, "Head of Operations": 0.004,
    CMO: 0.003, CTO: 0.006, CFO: 0.005, COO: 0.004, "Chief Marketing Officer": 0.003, "Marketing Director": 0.005, "Sales Director": 0.006, "Creative Director": 0.003, "Managing Director": 0.009, "Marketing Specialist": 0.008, "Content Manager": 0.004, "Social Media Manager": 0.005, "Product Manager": 0.012, "Project Manager": 0.018,
    "HR Manager": 0.008, "Office Manager": 0.009, "Account Manager": 0.013, "Account Executive": 0.01, "Business Development Manager": 0.007, "Sales Representative": 0.016, "Operations Manager": 0.012, "Finance Manager": 0.006, "Software Engineer": 0.03, "Engineering Manager": 0.006, "UX Designer": 0.004, Recruiter: 0.007, Dentist: 0.003, "Event Manager": 0.004,
  },
  keyword: { SaaS: 0.05, "E-commerce": 0.04, B2B: 0.06, Startup: 0.05, Marketplace: 0.012, "Artificial intelligence": 0.03, "Mobile app": 0.02, Subscription: 0.015, Sustainability: 0.018, Logistics: 0.02, Fashion: 0.012, Travel: 0.016 },
  industry: { "Software Development": 0.17, "Financial Services": 0.13, Retail: 0.12, Healthcare: 0.11, "Marketing Services": 0.08, Construction: 0.08, Education: 0.07, "Real Estate": 0.06, Manufacturing: 0.06, Hospitality: 0.05, "Legal Services": 0.03, Insurance: 0.03, Logistics: 0.02, "Food and Beverages": 0.02 },
  size: { "1-10": 0.17, "11-50": 0.24, "51-200": 0.25, "201-500": 0.15, "501-1000": 0.08, "1001+": 0.11 },
  seniority: { Manager: 0.24, Director: 0.17, Senior: 0.15, Head: 0.12, "C-suite": 0.1, Founder: 0.09, VP: 0.07, Owner: 0.06 },
  department: { Sales: 0.24, Engineering: 0.22, Marketing: 0.17, Operations: 0.16, Finance: 0.11, "Human Resources": 0.1 },
  country: { "United States": 0.34, "United Kingdom": 0.13, Germany: 0.1, France: 0.08, India: 0.08, Canada: 0.06, Netherlands: 0.04, Spain: 0.04, Australia: 0.04, Italy: 0.03, Poland: 0.02, Sweden: 0.015, Switzerland: 0.015, Ireland: 0.01, Singapore: 0.01, Portugal: 0.01 },
  city: { "New York": 0.03, London: 0.05, "San Francisco": 0.02, Berlin: 0.02, Paris: 0.03, Austin: 0.008, Toronto: 0.02, Amsterdam: 0.015, Munich: 0.01, Madrid: 0.014, Barcelona: 0.01, Dublin: 0.007, Sydney: 0.014, Chicago: 0.015 },
}
const COMPANIES = Object.fromEntries(["Google", "Microsoft", "Amazon", "Accenture", "Deloitte", "Salesforce", "HubSpot", "Shopify", "Mailchimp"].map((c) => [c, 0.002]))
/** Free ones also take the person's own words. */
const FILTERS: [Key, string, string, boolean?][] = [
  ["title", "Job title", "Head of Marketing", true],
  ["keyword", "Keywords", "SaaS, e-commerce", true],
  ["industry", "Industry", "Any"],
  ["size", "Headcount", "Any"],
  ["seniority", "Seniority", "Any"],
  ["department", "Department", "Any"],
  ["country", "Country", "Any"],
  ["city", "City", "Berlin, Austin", true],
]
const WITHOUT: [Out, string, string, Record<string, number>, boolean?][] = [
  ["title", "Job titles", "Assistant, Intern", { Intern: 0.01, Assistant: 0.02, Student: 0.01, Freelancer: 0.02, Consultant: 0.03, Recruiter: 0.007, ...SHARES.title }, true],
  ["keyword", "Keywords", "Agency, Non-profit", { Agency: 0.04, "Non-profit": 0.03, Government: 0.03, Freelance: 0.02, Outsourcing: 0.02, ...SHARES.keyword }, true],
  ["industry", "Industries", "None", SHARES.industry],
  ["company", "Companies", "Acme, Globex", COMPANIES, true],
]
const FACETS: [Key, string][] = [["seniority", "Seniority"], ["industry", "Industry"], ["size", "Company size"], ["country", "Country"]]
const EXAMPLES = ["SaaS founders in the US", "Marketing heads in Germany", "Heads of Sales at UK fintechs"]

const match = (f: Filters, x: Without, verified: boolean) => {
  let part = (Object.keys(f) as Key[]).reduce((n, k) => (f[k].length ? n * Math.min(1, f[k].reduce((s, v) => s + (SHARES[k][v] ?? 0.004), 0)) : n), 1)
  for (const [k, , , list] of WITHOUT) for (const v of x[k]) part *= 1 - (list[v] ?? 0.01) * 2
  return Math.round(24_318_640 * part * (verified ? 0.78 : 1))
}
/** Turns the sentence into filters. */
const WORDS: [RegExp, Key, string][] = [
  [/\b(heads? of marketing|marketing heads?)\b/i, "title", "Head of Marketing"],
  [/\b(heads? of sales|sales heads?)\b/i, "title", "Head of Sales"],
  [/\bmarketing managers?\b/i, "title", "Marketing Manager"],
  [/\b(hr|human resources) managers?\b/i, "title", "HR Manager"],
  [/\bceos?\b/i, "title", "CEO"],
  [/\bcmos?\b/i, "title", "CMO"],
  [/\bdentists?\b/i, "title", "Dentist"],
  [/\bfounders?\b/i, "seniority", "Founder"],
  [/\bowners?\b/i, "seniority", "Owner"],
  [/\bdirectors?\b/i, "seniority", "Director"],
  [/\b(saas|software|tech)\b/i, "industry", "Software Development"],
  [/\b(fintechs?|banks?|finance|financial)\b/i, "industry", "Financial Services"],
  [/\b(shops?|stores?|retail|e-?commerce)\b/i, "industry", "Retail"],
  [/\b(health\w*|clinics?|dentists?|hospitals?)\b/i, "industry", "Healthcare"],
  [/\bagenc(y|ies)\b/i, "industry", "Marketing Services"],
  [/\b(construction|builders?)\b/i, "industry", "Construction"],
  [/\b(schools?|education|universit\w+)\b/i, "industry", "Education"],
  [/\breal estate\b/i, "industry", "Real Estate"],
  [/\b(US|USA|United States|America|Texas|New York|California)\b/, "country", "United States"],
  [/\b(UK|United Kingdom|Britain|England|London)\b/, "country", "United Kingdom"],
  [/\b(Germany|Berlin|Munich)\b/i, "country", "Germany"],
  [/\b(France|Paris)\b/i, "country", "France"],
  [/\b(Spain|Madrid|Barcelona)\b/i, "country", "Spain"],
  [/\b(Netherlands|Amsterdam)\b/i, "country", "Netherlands"],
  [/\b(Canada|Toronto)\b/i, "country", "Canada"],
  [/\bIndia\b/i, "country", "India"],
  [/\b(Australia|Sydney)\b/i, "country", "Australia"],
]
const read = (text: string) => {
  const f: Filters = structuredClone(EMPTY)
  for (const [re, k, v] of WORDS) if (re.test(text) && !f[k].includes(v)) f[k].push(v)
  return f
}

/** Every filter is the same field: what is chosen stands inside, and typing suggests what to choose. */
function Filter({ label, hint, values, list, free, count, onChange }: { label: string; hint: string; values: string[]; list: Record<string, number>; free?: boolean; count?: (v: string) => number; onChange: (v: string[]) => void }) {
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const t = q.trim().toLowerCase()
  const starts = (v: string) => v.toLowerCase().split(/[\s-]+/).some((w) => w.startsWith(t)) || v.toLowerCase().startsWith(t)
  const known = [...new Set([...values, ...Object.keys(list)])]
  const items = t ? known.filter(starts).sort((a, b) => +b.toLowerCase().startsWith(t) - +a.toLowerCase().startsWith(t) || (list[b] ?? 0) - (list[a] ?? 0)) : known
  if (free && t && !known.some((v) => v.toLowerCase() === t)) items.push(q.trim())
  const drop = (v: string) => onChange(values.filter((x) => x !== v))
  return (
    <div className="grid min-w-0 gap-1">
      <label htmlFor={id} className="truncate pl-0.5 text-[12px] leading-4 text-muted-foreground">
        {label}
      </label>
      <Combobox.Root multiple items={items} filter={null} autoHighlight open={open} onOpenChange={setOpen} value={values} onValueChange={(v: string[]) => (onChange(v), setQ(""))} inputValue={q} onInputValueChange={setQ}>
        <div ref={box} data-filter={label} className="flex h-[34px] min-w-0 items-center gap-1 rounded-[10px] bg-(--field) pr-1 pl-1 shadow-[var(--shadow-control)] transition-shadow focus-within:shadow-[0_0_0_1px_var(--select)]">
          {values[0] && (
            <span className="flex h-[26px] min-w-0 shrink items-center gap-1 rounded-[7px] bg-white pr-1 pl-2 text-[13px] font-medium shadow-[var(--shadow-control)]">
              <span className="truncate" title={values.join(", ")}>{values[0]}</span>
              <button type="button" aria-label={`Remove ${values[0]}`} className="grid size-4 shrink-0 cursor-pointer place-items-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-[var(--select)] [&_svg]:size-3" onClick={() => drop(values[0])}>
                <XIcon />
              </button>
            </span>
          )}
          {values.length > 1 && <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">+{values.length - 1}</span>}
          <Combobox.Input
            id={id}
            placeholder={values.length ? "" : hint}
            className={`h-full min-w-6 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground max-sm:text-base ${values.length ? "w-6 pl-0.5" : "w-full pl-2"}`}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !q && values.length) drop(values[values.length - 1])
              // Escape leaves the field, not the whole window: the filters would be lost.
              if (e.key === "Escape") {
                e.preventBaseUIHandler()
                e.stopPropagation()
                if (open) setOpen(false)
                else if (q) setQ("")
                else e.currentTarget.blur()
              }
            }}
          />
          <Combobox.Trigger aria-label={`Show ${label.toLowerCase()}`} className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none [&_svg]:size-3.5">
            <ChevronDownIcon />
          </Combobox.Trigger>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner anchor={box} align="start" sideOffset={5} collisionPadding={10} className="z-50">
            <Combobox.Popup data-slot="popover-content" className="max-h-[min(19rem,var(--available-height))] w-[max(var(--anchor-width),15.5rem)] overflow-y-auto overscroll-contain text-fg outline-none">
              <Combobox.Empty className="px-2.5 py-2 text-[13px] text-muted-foreground empty:hidden">{items.length ? null : "Nothing matches."}</Combobox.Empty>
              <Combobox.List>
                {(v: string) => {
                  const own = !known.includes(v)
                  return (
                    <Combobox.Item key={v} value={v} className="flex h-[34px] cursor-pointer items-center gap-2 rounded-[9px] px-2.5 text-[13.5px] font-medium tracking-[-0.01em] outline-none select-none data-highlighted:bg-(--menu-highlight)">
                      {own && <PlusIcon className="size-3.5 shrink-0" />}
                      <span className="min-w-0 flex-1 truncate">{own ? `Add “${v}”` : v}</span>
                      {values.includes(v) ? <CheckIcon className="size-4 shrink-0" /> : count && !own && <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">{short(count(v))}</span>}
                    </Combobox.Item>
                  )
                }}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  )
}

/** Who is in the audience. A click on a row adds it to the filters or takes it out. */
function Facet({ name, k, f, total, toggle }: { name: string; k: Key; f: Filters; total: number; toggle: (v: string) => void }) {
  const all = Object.entries(SHARES[k]).filter(([v]) => !f[k].length || f[k].includes(v))
  const sum = all.reduce((s, [, n]) => s + n, 0)
  return (
    <div className="well min-w-0 p-1.5">
      <h4 className="px-2 py-1 text-[13px] text-muted-foreground">{name}</h4>
      {all
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([v, n]) => {
          const on = f[k].includes(v)
          return (
            <button key={v} type="button" aria-pressed={on} title={on ? "Remove from the filters" : "Add to the filters"} onClick={() => toggle(v)} className="relative isolate flex h-[26px] w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-[13px] outline-none hover:bg-(--menu-highlight) focus-visible:ring-1 focus-visible:ring-[var(--select)]">
              <span aria-hidden className={`absolute inset-y-0.5 left-0 -z-1 rounded-md ${on ? "bg-[#e4e4e7]" : "bg-[#f1f1f3]"}`} style={{ width: `${(n / sum) * 100}%` }} />
              {on && <CheckIcon className="size-3.5 shrink-0" />}
              <span className="min-w-0 flex-1 truncate">{v}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">{fmt(Math.round((total * n) / sum))}</span>
            </button>
          )
        })}
    </div>
  )
}

type Order = { name: string; asked: number; got: number; rows: Contact[] }
const COLUMNS = ["Email", "First name", "Last name", "Company", "Title", "Country"]
const cell = (list: string[], i: number, other: string[]) => (list.length ? list : other)[i % (list.length || other.length)]

/** Describe or filter, see the free count and examples, choose how many, pay, and use the new list. */
export function FindContacts({ hidden, onUse }: { hidden: boolean; onUse: (rows: Contact[], cols: string[], name: string) => void }) {
  const [text, setText] = React.useState("")
  const [miss, setMiss] = React.useState(false)
  const [f, setF] = React.useState<Filters>(EMPTY)
  const [x, setX] = React.useState<Without>(NOBODY)
  const [verified, setVerified] = React.useState(false)
  const [skip, setSkip] = React.useState(true)
  const [shown, setShown] = React.useState(false)
  /** Another look at the same people does not cost one more preview. */
  const [seen, setSeen] = React.useState(false)
  const [left, setLeft] = React.useState(5)
  const [many, setMany] = React.useState("250")
  const [per, setPer] = React.useState("")
  const [stage, setStage] = React.useState<"search" | "pay" | "work" | "done">("search")
  const [found, setFound] = React.useState(0)
  const [orders, setOrders] = React.useState<Order[]>([])

  // After a search the answer comes into view: on a phone the filters take the whole window.
  const results = React.useRef<HTMLDivElement>(null)
  const [asked, setAsked] = React.useState(0)
  React.useEffect(() => {
    if (asked && window.innerWidth < 640) results.current?.scrollIntoView({ block: "start", behavior: "smooth" })
  }, [asked])

  const searching = Object.values(f).some((v) => v.length)
  const bought = skip ? orders.reduce((n, o) => n + o.got, 0) : 0
  const total = Math.max(0, match(f, x, verified) - bought)
  const top = Math.min(MAX, total)
  const n = Math.min(Math.floor(+many) || 0, top)
  const name = Object.values(f).flat().join(", ")
  const change = (next: Filters) => (setF(next), setShown(false), setMiss(false))
  const clear = () => (change(EMPTY), setX(NOBODY), setText(""))
  const any = searching || Object.values(x).some((v) => v.length)
  const toggle = (k: Key) => (v: string) => change({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  const search = (t: string) => {
    if (!t.trim()) return
    setText(t)
    const next = read(t)
    if (Object.values(next).some((v) => v.length)) (change(next), setAsked((x) => x + 1))
    else setMiss(true)
  }
  const titles = [...f.title, ...(f.title.length ? [] : f.seniority)]
  const person = (c: Contact, i: number): Contact => ({ ...c, Title: cell(titles, i, ["Marketing Manager", "Head of Sales", "Director", "CMO", "Founder"]), Country: cell(f.country, i, ["United States", "Germany", "United Kingdom"]) })

  React.useEffect(() => {
    if (stage !== "work") return
    const got = n - Math.floor(n * 0.02)
    let x = 0
    const t = setInterval(() => {
      x += Math.ceil(n / 8)
      setFound(Math.min(x, got))
      if (x < n + n / 4) return
      clearInterval(t)
      const day = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })
      setOrders((o) => [{ name: `${name}, ${day}`, asked: n, got, rows: people(got).map(person) }, ...o])
      setStage("done")
    }, 260)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  React.useEffect(() => setSeen(false), [f, x, verified, skip])
  const last = orders[0]
  const lost = last ? last.asked - last.got : 0
  const use = (o: Order) => onUse(o.rows, COLUMNS, o.name)
  const quiet = "cursor-pointer rounded-md outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-[var(--select)]"
  const fields = "grid grid-cols-2 gap-x-2 gap-y-2.5 lg:grid-cols-4"
  const scroll = "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-y-auto rounded-[16px] p-px pb-1"
  return (
    <div id="find" className={`min-h-0 flex-1 flex-col ${hidden ? "hidden" : "flex"}`}>
      {stage === "search" && (
        <>
          <div className={scroll}>
            <Block
              title="Who to find"
              end={
                <span className="flex items-center gap-4">
                  {any && <button type="button" className={quiet} onClick={clear}>Clear all</button>}
                  <Switch size="sm" label="Verified emails only" checked={verified} onCheckedChange={(v) => (setVerified(v), setShown(false))} />
                </span>
              }
            >
              <div className={fields}>
                {FILTERS.map(([k, label, hint, free]) => (
                  <Filter key={k} label={label} hint={hint} values={f[k]} list={SHARES[k]} free={free} count={(v) => match({ ...f, [k]: [v] }, x, verified)} onChange={(v) => change({ ...f, [k]: v })} />
                ))}
              </div>
              <div id="without" className="grid gap-2 border-t pt-2.5">
                <h4 className="text-[13px] font-medium">Who to leave out</h4>
                <div className={fields}>
                  {WITHOUT.map(([k, label, hint, list, free]) => (
                    <Filter key={k} label={label} hint={hint} values={x[k]} list={list} free={free} onChange={(v) => (setX({ ...x, [k]: v }), setShown(false))} />
                  ))}
                </div>
                {orders.length > 0 && <Switch size="sm" label="Exclude people I already bought" checked={skip} onCheckedChange={(v) => (setSkip(v), setShown(false))} />}
              </div>
            </Block>
            {!searching && (
              <>
                {any && <Strip>Add who to find: a job title, a place or a kind of company. Leaving people out is not a search yet.</Strip>}
                <Block title="Or describe them in your own words">
                  <div className="flex gap-2">
                    <Input leadingIcon={<SearchIcon />} aria-label="Describe who you want to reach" placeholder="Heads of Sales at fintechs in the UK" value={text} onValueChange={setText} onKeyDown={(e) => e.key === "Enter" && search(text)} />
                    <Button variant="outline" disabled={!text.trim()} onClick={() => search(text)}>
                      Search
                    </Button>
                  </div>
                  {miss && <p role="status" className="text-[13px] text-destructive">That didn’t name anyone to search for. Try a job title, a place or a kind of company, or set the filters yourself.</p>}
                  <div className="flex flex-wrap gap-1.5">
                    {EXAMPLES.map((e) => (
                      <Button key={e} variant="outline" size="sm" onClick={() => search(e)}>
                        {e}
                      </Button>
                    ))}
                  </div>
                </Block>
                <Strip>${PRICE} per contact. Searching is free: you pay only for the contacts you choose to get.</Strip>
              </>
            )}
            {!searching && orders.length > 0 && (
              <Block title="Pick up where you left off" rows>
                <DeckList>
                  {orders.map((o, i) => (
                    <DeckRow key={i} note={`${o.got} of ${o.asked} delivered`} label={<span className="flex items-center gap-1">Use <ChevronRightIcon className="size-3.5" /></span>} onClick={() => use(o)}>
                      {o.name}
                    </DeckRow>
                  ))}
                </DeckList>
              </Block>
            )}
            {searching && (
              /* The same shape as the open AI block: a gray frame, the title in one line, the work in white blocks. */
              <section ref={results} id="found" aria-label="Results" className="gray scroll-mt-1 rounded-[22px] bg-[rgb(24_24_27/0.05)] p-1.5">
                <div className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1 pr-0.5 pb-1.5 pl-2.5">
                  <UsersIcon className="size-4 text-muted-foreground" />
                  <h3 role="status" className="min-w-0 flex-1 text-[13px] text-muted-foreground">
                    <b className="text-[15px] font-medium text-foreground tabular-nums">{fmt(total)}</b> {total === 1 ? "person" : "people"}
                    {total > 0 && <span className="max-sm:hidden"> at {fmt(Math.max(1, Math.round(total / 3)))} companies</span>}
                  </h3>
                  {total > 0 && (
                    <Choice
                      label="What to show"
                      className="h-8! [&_button]:h-[26px]! [&_button]:px-2.5"
                      value={shown ? "who" : "what"}
                      items={[{ value: "what", label: "Breakdown" }, { value: "who", label: "10 examples" }]}
                      onChange={(v) => {
                        if (v === "who" && !seen) setLeft((n) => Math.max(0, n - 1))
                        if (v === "who") setSeen(true)
                        setShown(v === "who")
                      }}
                    />
                  )}
                </div>
                {total === 0 ? (
                  <p className="well p-4 text-muted-foreground">Nobody matches these filters. Try broader titles, more countries or fewer exclusions.</p>
                ) : shown ? (
                  <div className="well p-1.5">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {["Name", "Title", "Company", "Location"].map((h) => (
                            <TableHead key={h}>{h}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {people(Math.min(10, total)).map(person).map((c, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              {c["First name"]} {c["Last name"][0]}.
                            </TableCell>
                            <TableCell>{c.Title}</TableCell>
                            <TableCell>{c.Company}</TableCell>
                            <TableCell>{c.Country}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <p className="px-2 pt-2 pb-1 text-[13px] text-muted-foreground">These are the first people your order would include. Emails and full names arrive with the purchase. {left} {left === 1 ? "preview" : "previews"} left today.</p>
                  </div>
                ) : (
                  <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                    {FACETS.map(([k, label]) => (
                      <Facet key={k} name={label} k={k} f={f} total={total} toggle={toggle(k)} />
                    ))}
                  </div>
                )}
                {total > 0 && (
                  <div className="well mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-2.5 p-2.5 pl-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] text-muted-foreground max-sm:w-full">How many</span>
                      <Choice label="How many contacts" value={String(n)} onChange={setMany} items={[100, 250, 500, 1000].filter((q) => q <= top).map((q) => ({ value: String(q), label: fmt(q) }))} className="max-sm:[&_button]:px-2" />
                      <Input className="w-[4.5rem]!" inputMode="numeric" aria-label="Custom quantity" value={many} onValueChange={(v) => setMany(v.replace(/\D/g, "").slice(0, 4))} onBlur={() => setMany(String(n))} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] text-muted-foreground">Max per company</span>
                      <Pick label="Max per company" className="w-28" value={per} onChange={setPer} items={[{ value: "", label: "No limit" }, ...[1, 2, 3, 5].map((q) => ({ value: String(q), label: String(q) }))]} />
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
          {searching && total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 sm:pl-3.5">
              <span className="min-w-0 flex-1 basis-60 text-[13px] text-muted-foreground max-sm:hidden">{n < MIN ? `Card payments start at ${MIN} contacts.` : "Each contact comes with a work email. If we cannot find one, the money goes back to your balance."}</span>
              <Button className="max-sm:w-full" disabled={n < MIN} onClick={() => setStage("pay")}>
                Get {fmt(n)} contacts · {money(n)}
              </Button>
            </div>
          )}
        </>
      )}
      {stage === "pay" && (
        <div className={scroll}>
          <Block title="Buy contacts">
            <dl className="grid gap-2 [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&_dt]:shrink-0 [&_dt]:text-muted-foreground">
              <div><dt>Who</dt><dd className="text-right">{name}</dd></div>
              <div><dt>Contacts</dt><dd>{fmt(n)}</dd></div>
              {per && <div><dt>Max per company</dt><dd>{per}</dd></div>}
              <div className="font-medium"><dt>Total</dt><dd>{money(n)}</dd></div>
            </dl>
            <div className="flex justify-between gap-2">
              <Button variant="ghost" onClick={() => setStage("search")}>Back</Button>
              <Button onClick={() => (setFound(0), setStage("work"))}>Pay {money(n)}</Button>
            </div>
          </Block>
          <Strip>They are added to a new list in your contact book. The contacts are delivered right away, so this purchase cannot be refunded. The fee for any contact without an email goes back to your balance.</Strip>
        </div>
      )}
      {stage === "work" && (
        <div className={scroll}>
          <Block title={found ? "Finding work emails…" : "Payment received. Preparing your contacts…"}>
            <div className="flex items-center gap-2.5" role="status">
              <LoaderIcon className="size-4 animate-spin" /> {fmt(found)} of {fmt(n)} contacts found
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[rgb(24_24_27/0.08)]" role="progressbar" aria-label="Delivery progress" aria-valuemin={0} aria-valuemax={n} aria-valuenow={found}>
              <div className="h-full rounded-full bg-[#18181b] transition-[width] duration-300" style={{ width: `${(found / n) * 100}%` }} />
            </div>
          </Block>
        </div>
      )}
      {stage === "done" && last && (
        <div className={scroll}>
          <Block title="Your order">
            <div className="flex items-start gap-2.5">
              <CircleCheckIcon className="mt-0.5 size-5 shrink-0 text-[var(--success-text)]" />
              <div className="min-w-0" role="status">
                <h4 className="font-medium">{fmt(last.got)} contacts are ready</h4>
                <p className="text-[13px] text-muted-foreground">They are in your new list “{last.name}”.</p>
                {lost > 0 && <p className="text-[13px] text-muted-foreground">{lost === 1 ? "1 person" : `${lost} people`} had no email we could find: {money(lost)} was credited to your balance.</p>}
              </div>
            </div>
            <div className="flex justify-between gap-2">
              <Button variant="ghost" onClick={() => (clear(), setStage("search"))}>Find more contacts</Button>
              <Button onClick={() => (use(last), clear(), setStage("search"))}>Use in my campaign</Button>
            </div>
          </Block>
        </div>
      )}
    </div>
  )
}
