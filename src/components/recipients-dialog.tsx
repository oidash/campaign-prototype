import * as React from "react"
import { BookUserIcon, ChevronDownIcon, CircleCheckIcon, FileUpIcon, LinkIcon, PencilLineIcon, SearchIcon, SheetIcon, UsersIcon, XIcon } from "@/components/icons"

import { Block, Strip } from "@/components/block"
import { Pick } from "@/components/common"
import { DeckList, DeckRow, Badge as Mark } from "@/components/deck"
import { VerifyPlate } from "@/components/verify-plate"
import { FindContacts } from "@/components/find-contacts"
import { FeatureDialog } from "@/components/feature-dialog"
import { Note, notify } from "@/components/notify"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/uistacks/input"
import { Tabs } from "@/components/uistacks/tabs"
import { Textarea } from "@/components/uistacks/textarea"
import { CFG, COLS, FIELDS, SOURCES, fmt, guess, loadSource, okMail, parseCsv, people, plural, type Contact } from "@/lib/data"
import { S as store, W, cap, closeRec, saveRows, setList, useStore, win } from "@/lib/store"
import { useIsMobile } from "@/hooks/use-mobile"

type Loaded = { rows: Contact[]; cols: string[]; src: string; map: Record<string, string>; link?: boolean; /** It is the list the campaign already has. */ own?: boolean }
const TABS = [
  ["sheet", SheetIcon, "Google Sheets"],
  ["file", FileUpIcon, "Upload a file"],
  ["book", BookUserIcon, "Contact book"],
  ["type", PencilLineIcon, "Type addresses"],
  ["find", SearchIcon, "Find new contacts"],
] as const

/** The chosen list: what it is and how to take another one. */
const Line = ({ icon, title, children, end }: { icon: React.ReactNode; title: React.ReactNode; children: React.ReactNode; end: React.ReactNode }) => (
  <div className="flex items-center gap-3 p-3">
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[11px] text-[#323232] shadow-[0_0_0_1px_rgb(24_24_27/0.12)] [&_svg]:size-5">{icon}</span>
    <div className="min-w-0 flex-1">
      <h3 className="flex items-center gap-2 font-medium">{title}</h3>
      <p className="text-[13px] text-muted-foreground">{children}</p>
    </div>
    <div className="shrink-0">{end}</div>
  </div>
)
const Lists = ({ items, icon: Icon, onPick }: { items: [string, string, string][]; icon: React.ElementType; onPick: (k: string) => void }) => (
  <DeckList>
    {items.map(([k, name, note]) => (
      <DeckRow key={k} badge={<Mark><Icon /></Mark>} label={note} onClick={() => onPick(k)}>
        {name}
      </DeckRow>
    ))}
  </DeckList>
)

function Mapping({ r, change, back }: { r: Loaded; change: (p: Partial<Loaded>, fixes?: Record<string, string | null>) => void; back: () => void }) {
  const S = useStore()
  const mail = r.map.Email
  const bad = (c: Contact) => !okMail((c[mail] || "").trim())
  const left = r.rows.filter(bad).length
  const g = r.rows.length - left
  // Rows that were wrong at the start stay on the screen when they are fixed, so that the person sees it worked.
  const [first, setFirst] = React.useState(() => r.rows.flatMap((c, i) => (bad(c) ? [i] : [])))
  const shown = [...first.filter((i) => !bad(r.rows[i])), ...first.filter((i) => bad(r.rows[i]))].slice(0, Math.max(5, first.length - left + 5)).sort((a, b) => a - b)
  /** How the wrong addresses looked at the start, by row. */
  const [was, setWas] = React.useState(() => r.rows.map((c) => (c[mail] || "").trim()))
  const remove = (rows: number[]) => {
    const gone = new Set(rows)
    const kept = r.rows.map((_, i) => i).filter((i) => !gone.has(i))
    setFirst(first.filter((i) => !gone.has(i)).map((i) => kept.indexOf(i)))
    setWas(kept.map((i) => was[i]))
    change({ rows: kept.map((i) => r.rows[i]) }, Object.fromEntries(rows.map((i) => [was[i], null])))
  }
  const found = ["First name", "Last name", "Company"].filter((k) => r.map[k])
  const cols = r.cols.map((c) => ({ value: c, label: c }))
  const pick = (k: string, none?: boolean) => <Pick label={`${k} column`} className="w-40" value={r.map[k] || ""} items={none ? [{ value: "", label: "None" }, ...cols] : cols} onChange={(v) => change({ map: { ...r.map, [k]: v } })} />
  return (
    <>
      <Block title="Your list" rows>
        <Line
          icon={<SheetIcon />}
          title={<span className="truncate">{r.src}</span>}
          end={<Button variant="outline" size="sm" onClick={back}>Choose another</Button>}
        >
          {plural(g, "contact", "contacts")}
        </Line>
        {(g > cap() || r.link) && (
          <div className="grid gap-1 p-1 pt-0">
            {g > cap() && (
              <Strip>
                <b className="font-medium text-foreground">{cap()} of {fmt(g)} emails go out today on {S.plan}.</b> You can send {g > CFG.google ? CFG.google : "the whole list"} today for ${CFG.once} once, no subscription. Choose before sending.
              </Strip>
            )}
            {r.link && <Strip>The table is loaded. You can close public access to it now: it has personal addresses.</Strip>}
          </div>
        )}
      </Block>
      <VerifyPlate emails={r.rows.filter((c) => !bad(c)).map((c) => c[mail].trim())} />
      {shown.length > 0 && (
        <Block
          title={left ? plural(left, "wrong address", "wrong addresses") : "All addresses are fixed"}
          end={!left ? <CircleCheckIcon className="size-4 text-[var(--success-text)]" /> : left > 1 && <Button variant="ghost" size="sm" className="-my-1 px-2! text-muted-foreground! hover:text-foreground!" onClick={() => remove(r.rows.flatMap((c, i) => (bad(c) ? [i] : [])))}>Remove all {left}</Button>}
        >
          {shown.map((i) => {
            const c = r.rows[i]
            return (
              <Field key={i} orientation="horizontal">
                <FieldLabel htmlFor={"fix" + i} className="w-28 shrink-0! grow-0! truncate max-sm:w-16">
                  {c[r.map["First name"]] || `Row ${i + 2}`}
                </FieldLabel>
                <div className="min-w-0 flex-1 [&_input]:min-w-0">
                <Input
                  id={"fix" + i}
                  validation={okMail((c[mail] || "").trim()) ? "success" : "error"}
                  value={c[mail]}
                  onValueChange={(v) => change({ rows: r.rows.map((x, j) => (j === i ? { ...x, [mail]: v } : x)) }, { [was[i]]: v.trim() })}
                />
                </div>
                {bad(c) && (
                  <Button variant="ghost" size="icon-sm" className="shrink-0" aria-label={`Remove ${c[mail] || "this contact"} from the list`} title="Remove from the list" onClick={() => remove([i])}>
                    <XIcon />
                  </Button>
                )}
              </Field>
            )
          })}
        </Block>
      )}
      <Block title="Columns" end="Each one is a tag in the email">
        <Field orientation="horizontal">
          <FieldTitle className="flex-1">Email</FieldTitle>
          {pick("Email")}
        </Field>
        <Collapsible className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <CollapsibleTrigger className="group flex min-h-8 items-center justify-between gap-2 rounded-md text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-[var(--select)] [&_svg]:size-4">
            <span className="text-left">
              More fields{found.length > 0 && <span className="text-muted-foreground">: {found.join(", ").toLowerCase()} found</span>}
            </span>
            <ChevronDownIcon className="transition-transform group-data-panel-open:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <FieldGroup className="gap-3">
              {FIELDS.map(([k, d]) => (
                <Field key={k} orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{k}</FieldTitle>
                    <FieldDescription>{d}</FieldDescription>
                  </FieldContent>
                  {pick(k, true)}
                </Field>
              ))}
              <Strip>Other columns are available as tags under their own names.</Strip>
            </FieldGroup>
          </CollapsibleContent>
        </Collapsible>
      </Block>
    </>
  )
}

function Body() {
  const S = useStore()
  const mobile = useIsMobile()
  const [tab, setTab] = React.useState(W.recTab || "sheet")
  const [r, setR] = React.useState<Loaded | null>(() => (S.list ? { rows: S.list, cols: S.cols, src: S.src, map: { ...guess(S.cols), ...S.map }, own: true } : null))
  const [err, setErr] = React.useState("")
  const [url, setUrl] = React.useState("")
  const [addr, setAddr] = React.useState("")
  // Finding people has its own steps and its own button at the bottom.
  const finding = tab === "find" && !r

  const put = (rows: Contact[], cols: string[], src: string, link = false) => {
    setErr("")
    const map = guess(cols)
    if (!map.Email) {
      map.Email = cols.find((c) => rows.some((x) => okMail(x[c]))) || cols[0]
      if (!rows.some((x) => okMail(x[map.Email]))) notify("We did not find emails", { text: "Choose the column with emails.", variant: "warning" })
    }
    setR({ rows, cols, src, map, link })
  }
  const source = (k: string) => {
    if (k === "partners") return setErr("Google did not give access to this table: it belongs to another account. Paste a link to it below.")
    const key = k as keyof typeof SOURCES
    put(loadSource(key), COLS, SOURCES[key].name)
  }
  const byLink = () => (/^https:\/\/docs\.google\.com\/spreadsheets\//.test(url.trim()) ? put(loadSource("clients"), COLS, "Clients 2026", true) : setErr("This does not look like a link to a Google Sheet. Copy it from the address bar of the table."))
  const read = async (f?: File) => {
    if (!f) return
    if (!/\.(csv|txt)$/i.test(f.name)) return setErr("This prototype reads CSV files. Save the table as CSV and try again.")
    const rows = parseCsv((await f.text()).replace(/^\ufeff/, ""))
    if (rows.length < 2) return setErr("This table is empty. Choose another file.")
    const cols = rows[0].map((c, i) => c.trim() || `Column ${i + 1}`)
    put(
      rows.slice(1).map((x) => Object.fromEntries(cols.map((c, i) => [c, (x[i] || "").trim()]))),
      cols,
      f.name
    )
  }
  const typedList = [...new Set(addr.split(/[\s,;]+/).filter(Boolean))]
  const wrong = typedList.filter((x) => !okMail(x)).length
  const count = r ? r.rows.filter((c) => okMail(c[r.map.Email])).length : tab === "type" ? typedList.length - wrong : 0
  const add = () =>
    r
      ? setList(
          r.rows.map((c) => ({ ...c, [r.map.Email]: (c[r.map.Email] || "").trim(), Email: (c[r.map.Email] || "").trim() })),
          r.cols,
          r.map,
          r.src
        )
      : setList(
          typedList.map((Email) => ({ Email })),
          ["Email"],
          { Email: "Email" },
          "Typed addresses"
        )
  const change = (p: Partial<Loaded>, fixes = {}) => {
    const next = { ...r!, ...p }
    setR(next.rows.length ? next : null)
    if (next.own && p.rows) saveRows(next.rows, next.map, fixes)
  }
  const left = r ? r.rows.length - count : 0
  // The list of the campaign is already up to date, only another choice of columns has to be applied.
  const moved = !!r?.own && Object.entries(r.map).some(([k, v]) => (v || "") !== (S.map[k] || ""))
  const Err = err && (
    <Note variant="destructive" title={err} />
  )
  return (
    <>
      <DialogHeader>
        <DialogTitle>Select recipients</DialogTitle>
        <DialogDescription>Choose where your contacts are. Each column becomes a tag you can put in the email.</DialogDescription>
      </DialogHeader>
      <div className="flex min-h-0 flex-1 gap-1.5 max-md:flex-col">
        <div className="shrink-0 max-md:px-1 max-md:pt-0.5 max-md:pb-1 md:w-56 md:px-1">
          <Tabs
            variant={mobile ? "pill" : "vertical"}
            label="Where your contacts are"
            value={tab}
            onValueChange={(v) => {
              setTab(v)
              setR(null)
              setErr("")
            }}
            items={TABS.map(([value, Icon, label]) => ({ value, label, icon: <Icon size={16} strokeWidth={1.5} />, count: value === "find" ? "Paid" : undefined }))}
          />
        </div>
        <FindContacts hidden={!finding} onUse={(rows, cols, name) => put(rows, cols, name)} />
        <div className={finding ? "hidden" : "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-y-auto rounded-[16px] p-px pb-1"}>
          {r ? (
            <Mapping key={r.src + r.map.Email} r={r} change={change} back={() => setR(null)} />
          ) : (
            <>
              {tab === "sheet" && (
                <>
                  <Block title="Your Google Sheets" rows>
                    <Lists icon={SheetIcon} onPick={source} items={[["clients", "Clients 2026", "180 rows"], ["event", "Event guests", "42 rows"], ["partners", "Partners", "another account"]]} />
                  </Block>
                  {Err}
                  <Block title="Or paste a link">
                    <div className="flex gap-2">
                      <Input id="url" type="url" aria-label="Link to the table" leadingIcon={<LinkIcon />} placeholder="https://docs.google.com/spreadsheets/…" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && byLink()} />
                      <Button variant="outline" onClick={byLink}>
                        Load
                      </Button>
                    </div>
                    <FieldDescription>Works for a table from any Google account. In the table: Share, then “Anyone with the link”.</FieldDescription>
                  </Block>
                </>
              )}
              {tab === "file" && (
                <>
                  <Block title="Your file" end="CSV, column names in the first row">
                    <div
                      className="gray grid justify-items-center gap-3 rounded-[11px] border border-dashed border-track-strong bg-[#f5f5f6] p-8 text-center"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        read(e.dataTransfer.files[0])
                      }}
                    >
                      <Mark><FileUpIcon /></Mark>
                      Drop a CSV file here
                      <label className="relative inline-flex h-9 items-center rounded-[11px] bg-(--ctl) px-3.5 text-[13px] font-medium shadow-[var(--shadow-control)] hover:bg-(--ctl-hover) focus-within:ring-1 focus-within:ring-[var(--select)]">
                        Choose a file
                        <input id="file" type="file" accept=".csv,.txt" className="absolute inset-0 opacity-0" onChange={(e) => read(e.target.files?.[0])} />
                      </label>
                    </div>
                  </Block>
                  {Err}
                  <Block title="No file at hand? Try an example" rows>
                    <Lists icon={SheetIcon} onPick={source} items={[["clients", "Clients 2026", "180 contacts"], ["event", "Event guests", "42 contacts"]]} />
                  </Block>
                </>
              )}
              {tab === "book" && (
                <Block title="Saved lists" rows>
                  <Lists icon={UsersIcon} onPick={source} items={[["event", "Event guests", "42 contacts"], ["clients", "Clients 2026", "180 contacts"]]} />
                </Block>
              )}
              {tab === "type" && (
                <Block title="Addresses" end={wrong > 0 ? <span className="text-destructive">{plural(wrong, "wrong address", "wrong addresses")}, marked red</span> : "One per line or separated by commas"}>
                  <Textarea id="addr" aria-label="Addresses, one per line or separated by commas" minRows={7} placeholder="emma@example.com, noah@example.com" value={addr} onValueChange={setAddr} />
                  {typedList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {typedList.slice(0, 60).map((x) => (
                        <Badge key={x} variant={okMail(x) ? "outline" : "destructive"}>
                          {x}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Block>
              )}
            </>
          )}
        </div>
      </div>
      <DialogFooter className={finding ? "hidden" : "items-center sm:justify-between"}>
        <span className="text-[13px] text-muted-foreground">
          {count ? `${plural(count, "person", "people")} will get the email` : "No recipients yet"}
          {left > 0 && <span className="text-destructive">, {plural(left, "address is", "addresses are")} still wrong</span>}
        </span>
        <Button disabled={!count} onClick={r?.own && !moved ? closeRec : add}>
          {r?.own ? (W.recBack ? "Back to preview" : "Done") : "Add to campaign"}
        </Button>
      </DialogFooter>
      <FeatureDialog host="rec" />
    </>
  )
}

export function RecipientsDialog() {
  useStore()
  return (
    <Dialog open={W.rec && W.page === "campaign"} onOpenChange={(rec) => !rec && closeRec()}>
      {/* While the person looks at the plans, the loaded list waits here. */}
      <DialogContent keepMounted={W.rec} className="flex h-[min(44rem,calc(100dvh-2rem))] flex-col sm:max-w-[min(68rem,calc(100%-2rem))]">
        <Body key={store.src} />
      </DialogContent>
    </Dialog>
  )
}
