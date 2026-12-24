import * as React from "react"
import { CheckIcon, ChevronRightIcon, CreditCardIcon, HelpIcon, InvoiceIcon, LanguagesIcon, LogOutIcon, StarIcon, SunIcon, UnfoldIcon, UserPlusIcon } from "@/components/icons"

import photo from "@/assets/profile.jpg"
import { Badge } from "@/components/ui/badge"
import { DeckList, DeckRow } from "@/components/deck"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { pro, useStore } from "@/lib/store"

const LANGUAGES = ["English", "Русский", "Español", "Português", "Français", "Deutsch", "Italiano", "Polski", "Nederlands", "Svenska", "Türkçe", "Bahasa Indonesia", "ไทย", "हिन्दी", "中文", "日本語", "한국어", "العربية"]
const THEMES = ["Light", "Dark", "System"]

const Photo = ({ className }: { className: string }) => <img src={photo} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
const icon = (Icon: React.ElementType) => (
  <span className="grid size-7 shrink-0 place-items-center text-muted-foreground [&_svg]:size-[17px]">
    <Icon />
  </span>
)

/** Opens to the side. The choice is only marked: the prototype is in English and light. */
function Choose({ Icon, name, items }: { Icon: React.ElementType; name: string; items: string[] }) {
  const [on, setOn] = React.useState(items[0])
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<DeckRow badge={icon(Icon)} label={<span className="flex items-center gap-1">{on} <ChevronRightIcon className="size-3.5" /></span>} />}>{name}</PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={10} className="w-48 gap-0.5">
        <DeckList className="max-h-[min(322px,60vh)] overflow-y-auto overscroll-contain">
          {items.map((x) => (
            <DeckRow key={x} aria-pressed={x === on} label={x === on ? <CheckIcon className="size-4 text-foreground" /> : undefined} onClick={() => (setOn(x), setOpen(false))}>
              {x}
            </DeckRow>
          ))}
        </DeckList>
      </PopoverContent>
    </Popover>
  )
}

/** The profile at the bottom of the sidebar, with the same menu as in the product, without the tour. The items open nothing in this prototype. */
export function AccountMenu({ children }: { children: (text: React.ReactNode, end: React.ReactNode) => React.ReactNode }) {
  useStore()
  const [open, setOpen] = React.useState(false)
  const close = () => setOpen(false)
  const row = (Icon: React.ElementType, name: string) => (
    <DeckRow badge={icon(Icon)} onClick={close}>
      {name}
    </DeckRow>
  )
  const text = (
    <span className="grid min-w-0 flex-1 text-left leading-tight">
      <span className="truncate text-[13.5px] font-medium">Alex Morgan</span>
      <span className="truncate text-[12px] text-muted-foreground">alex@example.com</span>
    </span>
  )
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label="Account, Alex Morgan" data-t="account" className="flex h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-[13px] px-2 tracking-[-0.01em] outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-1 focus-visible:ring-[var(--select)] focus-visible:ring-inset aria-expanded:bg-sidebar-accent">
        <Photo className="size-8" />
        {children(text, <UnfoldIcon className="size-4 text-muted-foreground" />)}
      </PopoverTrigger>
      <PopoverContent id="account" side="top" align="start" sideOffset={8} className="w-[272px] max-w-[calc(100vw-2rem)] gap-1.5 rounded-[20px]! bg-[#f5f5f6]! p-1.5!">
        <div className="well rounded-[14px]! p-1">
          <div className="flex items-center gap-2.5 px-1.5 py-1.5">
            <Photo className="size-9" />
            {text}
            <Badge variant="secondary">{pro() ? "Premium" : "Free plan"}</Badge>
          </div>
          <DeckList>{row(UserPlusIcon, "Add another account")}</DeckList>
        </div>
        <div className="well rounded-[14px]! p-1">
          <DeckList>
            {row(CreditCardIcon, "Billing")}
            {row(InvoiceIcon, "Invoices")}
            {row(StarIcon, "View all plans")}
            <Choose Icon={LanguagesIcon} name="Language" items={LANGUAGES} />
            <Choose Icon={SunIcon} name="Theme" items={THEMES} />
            {row(HelpIcon, "Support")}
            {row(LogOutIcon, "Sign out")}
          </DeckList>
        </div>
      </PopoverContent>
    </Popover>
  )
}
