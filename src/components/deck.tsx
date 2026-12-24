import * as React from "react"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"

import { MetalIcon } from "@/components/metal"
import { fieldOf } from "@/lib/deck"
import { colorOf } from "@/lib/store"

/** The white square with a thin line and an icon in a muted color. Every element of the deck starts with it. Only AI is metal. */
export function Badge({ children, small, alert, tone = "plain", color }: { color?: number; children: React.ReactNode; small?: boolean; alert?: boolean; tone?: "plain" | "tag" | "ai" }) {
  return (
    <span aria-hidden data-c={color} className={`deck-badge ${small ? "size-6 rounded-[7px] [&_svg]:size-[15px]!" : "size-[30px] rounded-[9px] [&_svg]:size-[18px]!"} ${alert ? "is-alert" : "is-" + tone}`}>
      {tone !== "ai" ? children : <MetalIcon>{children}</MetalIcon>}
    </span>
  )
}
export const Glyph = ({ icon }: { icon: IconSvgElement }) => <HugeiconsIcon icon={icon} strokeWidth={1.9} />
/** The badge of a merge tag: the same icon in the menu, in the email and in the assistant. */
export const FieldBadge = ({ name, small }: { name: string; small?: boolean }) => {
  return (
    <Badge small={small} tone="tag" color={colorOf(name)}>
      <Glyph icon={fieldOf(name)} />
    </Badge>
  )
}

const Active = React.createContext<{ on: string; set: (id: string) => void }>({ on: "", set: () => {} })
/** A list of rows. The gray highlight slides to the row under the pointer, as in Mention Deck. */
export function DeckList({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [on, set] = React.useState("")
  const id = React.useId()
  const ref = React.useRef<HTMLDivElement>(null)
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    const rows = [...ref.current!.querySelectorAll<HTMLElement>("[data-deck-row]:not(:disabled)")]
    if (!rows.length) return
    e.preventDefault()
    const i = rows.indexOf(document.activeElement as HTMLElement)
    rows[(i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length].focus()
  }
  return (
    <LayoutGroup id={id}>
      <Active.Provider value={{ on, set }}>
        <div ref={ref} className={`grid ${className}`} onKeyDown={move} onPointerLeave={() => set("")}>
          {children}
        </div>
      </Active.Provider>
    </LayoutGroup>
  )
}
export function DeckRow({ badge, label, note, children, className = "", ...props }: { badge?: React.ReactNode; label?: React.ReactNode; note?: string } & Omit<React.ComponentProps<"button">, "ref">) {
  const id = React.useId()
  const { on, set } = React.useContext(Active)
  const reduce = useReducedMotion()
  const active = on === id
  return (
    <button
      type="button"
      data-deck-row
      className={`relative isolate flex w-full items-center gap-2.5 pr-2.5 text-left text-[13.5px] font-medium tracking-[-0.01em] outline-none disabled:pointer-events-none disabled:opacity-50 ${note ? "min-h-[52px] py-1.5" : badge ? "h-10" : "h-[34px]"} ${badge ? "pl-1.5" : "pl-2.5"} ${className}`}
      onPointerMove={(e) => e.pointerType === "mouse" && !active && set(id)}
      onFocus={() => set(id)}
      {...props}
    >
      {active && <motion.span aria-hidden layoutId={reduce ? undefined : "row"} className="absolute inset-0 -z-1 rounded-[9px] bg-(--menu-highlight)" transition={{ type: "spring", stiffness: 630, damping: 43 }} />}
      {badge}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate">{children}</span>
        </span>
        {note && <span className="block text-[12.5px] leading-snug font-normal text-muted-foreground">{note}</span>}
      </span>
      {label && <span className="max-w-32 shrink-0 truncate text-xs font-normal text-muted-foreground">{label}</span>}
      {active && <HugeiconsIcon icon={ArrowTurnBackwardIcon} size={15} strokeWidth={1.8} aria-hidden className="shrink-0 max-sm:hidden" />}
    </button>
  )
}
