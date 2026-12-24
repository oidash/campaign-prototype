import { BookUserIcon, FileUpIcon, SheetIcon } from "@/components/icons"

import MentionDeck, { type Mention } from "@/components/mention-deck"
import { COLS, SOURCES, guess, loadSource, okMail, people, plural, type Contact } from "@/lib/data"
import { S as store, dropList, setList, useStore, withFixes, win } from "@/lib/store"

const LISTS = Object.keys(SOURCES) as (keyof typeof SOURCES)[]
const ONE: Record<string, Contact> = Object.fromEntries(
  [["Mira", "Chen", "Bluepost", "a new website"], ["Theo", "Park", "Halden", "brand photography"], ["Ruby", "Quinn", "Verdant", "packaging design"]].map(([f, l, c, i]) => [`${f} ${l}`, { Email: `${f}.${l}@example.com`.toLowerCase(), "First name": f, "Last name": l, Company: c, Interest: i }])
)
const rowsOf = (id: string): Contact[] => (id in SOURCES ? loadSource(id as keyof typeof SOURCES) : ONE[id] ? [ONE[id]] : [])

/** To: lists and people are chosen right in the field. Everything else opens the window with all the ways to add contacts. */
export function RecipientsField() {
  const S = useStore()
  const more = () => win({ rec: true, recNext: null })
  const own = S.picks[0] === "own"
  const items: Mention[] = [
    ...(own ? [{ id: "own", name: S.src, type: "document" as const, label: plural(S.list?.length || 0, "contact", "contacts"), icon: <SheetIcon /> }] : []),
    ...LISTS.filter((k) => !own || SOURCES[k].name !== S.src).map((k) => ({ id: k, name: SOURCES[k].name, type: "document" as const, label: plural(SOURCES[k].k, "contact", "contacts"), icon: <SheetIcon /> })),
    ...Object.keys(ONE).map((k) => ({ id: k, name: k, type: "person" as const, label: "Person" })),
    { id: "file", name: "Upload a file", type: "document", label: "CSV, XLSX", icon: <FileUpIcon />, action: more },
    { id: "more", name: "More ways to add people", type: "document", label: "", icon: <BookUserIcon />, action: more },
  ]
  const change = (ids: string[]) => {
    if (!ids.length) return dropList()
    // A list that was set up in the window has its own columns, so it is replaced, not mixed.
    const next = ids.filter((x) => x !== "own")
    const seen = new Set<string>()
    const rows = withFixes(next.flatMap(rowsOf)).filter((c) => !okMail(c.Email) || (!seen.has(c.Email) && !!seen.add(c.Email)))
    setList(rows, COLS, guess(COLS), next.map((x) => items.find((i) => i.id === x)!.name).join(", "), next)
  }
  return (
    <MentionDeck
      className="w-fit min-w-[min(280px,100%)]"
      radius={12}
      items={items}
      value={S.list ? S.picks : []}
      onChange={change}
      placeholder={S.list ? "Add more" : "Add a list or a person"}
      ariaLabel="Add recipients"
      side="bottom"
      maxItems={6}
      background="#f5f5f6"
      color="#18181b"
    />
  )
}
export const sampleOf = (tag: string) => (store.list?.[0] || people(1)[0])[store.map[tag] || tag] || ""
