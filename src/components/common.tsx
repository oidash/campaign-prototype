import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { has, type Plan } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Marks a paid feature until it is bought. */
/** Which plan a feature needs. On the badge Professional is short: Pro. */
export const Tier = ({ children, className }: { children: string; className?: string }) => (has(children as Plan) ? null : <Badge variant="secondary" className={className}>{children === "Professional" ? "Pro" : children}</Badge>)
export const Html = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />

type Option = { value: string; label: React.ReactNode }
/** One choice out of several: the site's track with a pill that slides to the chosen one. */
export function Choice({ value, onChange, items, label, className }: { value: string; onChange: (v: string) => void; items: (string | Option)[]; label: string; className?: string }) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const options = items.map((i) => (typeof i === "string" ? { value: i, label: i } : i))
  const move = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    const n = (options.findIndex((o) => o.value === value) + d + options.length) % options.length
    onChange(options[n].value)
    ;(e.currentTarget.children[n] as HTMLElement).focus()
  }
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={move} className={cn("inline-flex h-9 w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-[11px] bg-(--ctl) p-[3px] shadow-[var(--shadow-control)] [scrollbar-width:none]", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => !on && onChange(o.value)}
            className={cn("relative isolate h-[30px] shrink-0 cursor-pointer rounded-[8px] px-3 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap outline-none transition-colors focus-visible:ring-1 focus-visible:ring-[var(--select)]", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {on && <motion.span aria-hidden layoutId={reduce ? undefined : id} className="absolute inset-0 -z-1 rounded-[8px] bg-(--pill) shadow-[var(--pill-shadow)]" transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }} />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
export function Pick({ value, onChange, items, label, className }: { value: string; onChange: (v: string) => void; items: { value: string; label: string }[]; label: string; className?: string }) {
  return (
    <Select value={value} onValueChange={(v) => onChange((v as string) ?? "")} items={items}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
/** Editable text. React never touches what is inside. */
export const Editable = React.memo(
  function Editable({ html, className, ...props }: { html?: string } & React.ComponentProps<"div">) {
    const ref = React.useRef<HTMLDivElement>(null)
    React.useLayoutEffect(() => {
      if (html !== undefined && ref.current) ref.current.innerHTML = html
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" className={cn("ed", className)} {...props} />
  },
  (a, b) => a.hidden === b.hidden && a.className === b.className
)
export function useWide(query = "(min-width: 1180px)") {
  const [m, setM] = React.useState(() => matchMedia(query).matches)
  React.useEffect(() => {
    const q = matchMedia(query)
    const f = () => setM(q.matches)
    q.addEventListener("change", f)
    return () => q.removeEventListener("change", f)
  }, [query])
  return m
}
