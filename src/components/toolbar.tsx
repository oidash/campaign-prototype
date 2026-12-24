import * as React from "react"
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BaselineIcon, BoldIcon, ChevronDownIcon, CodeXmlIcon, EllipsisIcon, EyeIcon, FileTextIcon, HardDriveIcon, IndentDecreaseIcon, IndentIncreaseIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, MailXIcon, OmegaIcon, PaperclipIcon, Redo2Icon, RemoveFormattingIcon, StrikethroughIcon, TableIcon, TagIcon, TextQuoteIcon, UnderlineIcon, Undo2Icon } from "@/components/icons"

import { Badge, DeckList, DeckRow, FieldBadge } from "@/components/deck"
import { sampleOf } from "@/components/recipients-field"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import WarmTooltip, { WarmTooltipGroup } from "@/components/warm-tooltip"
import { Input } from "@/components/uistacks/input"
import { Textarea } from "@/components/uistacks/textarea"
import { esc } from "@/lib/data"
import { attachBlobs } from "@/lib/files"
import { allTemplates, applyTemplate, el, format, insertTag, tagNames, tip, typed, useStore, win } from "@/lib/store"

const FONTS = [["Sans serif", "Arial, sans-serif"], ["Serif", "Times New Roman, serif"], ["Fixed width", "Courier New, monospace"], ["Georgia", "Georgia, serif"], ["Trebuchet", "Trebuchet MS, sans-serif"], ["Verdana", "Verdana, sans-serif"]]
const SIZES = [["Small", "2"], ["Normal", "3"], ["Large", "5"], ["Huge", "6"]]
const COLORS = ["#18181b", "#67676c", "#d93025", "#e8710a", "#188038", "#0b57d0", "#7b1fa2", "#c2185b"]
const MARKS = ["#ffffff", "#fef7c3", "#ffe0d6", "#dcf5e3", "#d9e7fd", "#eadcf8"]
const SIGNS = [..."—–•…©®™€£¥°±×÷←→↑↓✓★♥☺"]

// The editor keeps its selection while a menu is open. Only the keyboard moves focus into the menu.
const byKeyboard = (type: string) => type === "keyboard"
const hold = (e: React.MouseEvent) => (e.target as Element).tagName !== "INPUT" && e.preventDefault()

const key = (k: string) => (/Mac|iPhone|iPad/.test(navigator.platform) ? `⌘${k}` : `Ctrl ${k}`)
const KEYS: Record<string, string> = { Undo: "Z", Bold: "B", Italic: "I", Underline: "U" }
/** The name of a tool. The first one waits a little, the next ones slide over at once. */
const Hint = ({ label, off, children }: { label: string; off?: boolean; children: React.ReactElement<Record<string, unknown>> }) => (
  <WarmTooltip content={label} shortcut={KEYS[label] && key(KEYS[label])} size="sm" arrow={false} radius={8} surfaceColor="#ffffff" inkColor="#18181b" disabled={off}>
    {children}
  </WarmTooltip>
)

function Menu({ label, icon, wide, className = "w-44", focus, children }: { label: string; icon: React.ReactNode; wide?: boolean; className?: string; focus?: boolean; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Hint label={label} off={open}>
        <PopoverTrigger aria-label={label} data-wide={wide || undefined} className={`inline-flex h-[30px] shrink-0 items-center gap-1 rounded-[8px] text-[13px] tracking-[-0.01em] font-medium outline-none transition-colors hover:bg-[rgb(24_24_27/0.045)] focus-visible:ring-1 focus-visible:ring-[var(--select)] aria-expanded:bg-white aria-expanded:shadow-[var(--tool-raised-shadow)] [&_svg]:size-4 ${wide ? "px-2.5" : "px-1.5"}`}>
        {icon}
        <ChevronDownIcon className="size-3! text-muted-foreground" />
        </PopoverTrigger>
      </Hint>
      <PopoverContent side="top" align="start" sideOffset={8} initialFocus={focus ? undefined : byKeyboard} finalFocus={byKeyboard} className={`gap-0.5 ${className}`} onMouseDown={hold}>
        <DeckList>{children(() => setOpen(false))}</DeckList>
      </PopoverContent>
    </Popover>
  )
}
const Row = ({ onClick, icon: Icon, children, style }: { onClick: () => void; icon?: React.ElementType; children: React.ReactNode; style?: React.CSSProperties }) => (
  <DeckRow style={style} onClick={onClick} badge={Icon && <Badge><Icon /></Badge>}>
    {children}
  </DeckRow>
)
const Swatches = ({ title, colors, pick }: { title: string; colors: string[]; pick: (c: string) => void }) => (
  <div className="p-1.5">
    <p className="mb-1.5 text-xs text-muted-foreground">{title}</p>
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c) => (
        <button key={c} type="button" aria-label={`${title} ${c}`} className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)] outline-none focus-visible:ring-1 focus-visible:ring-[var(--select)]" style={{ background: c }} onClick={() => pick(c)} />
      ))}
    </div>
  </div>
)

function Link({ close }: { close: () => void }) {
  const [url, setUrl] = React.useState("")
  const add = () => {
    const v = url.trim()
    if (!v) return
    const href = /^(https?:|mailto:)/i.test(v) ? v : /^[^\s/]+@[^\s/]+$/.test(v) ? `mailto:${v}` : `https://${v}`
    close()
    format("link", href)
  }
  return (
    <div className="flex gap-2 p-1">
      <Input aria-label="Link address" placeholder="example.com" size="sm" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
      <Button size="sm" onClick={add}>
        Add
      </Button>
    </div>
  )
}

/** Scripts and event handlers are dropped: only the look of the email is kept. */
const clean = (html: string) => {
  const d = new DOMParser().parseFromString(html, "text/html")
  d.querySelectorAll("script,style,iframe,object,embed,link,meta,form").forEach((e) => e.remove())
  d.querySelectorAll("*").forEach((e) => [...e.attributes].forEach((a) => (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*(javascript|data):/i.test(a.value))) && e.removeAttribute(a.name)))
  return d.body.innerHTML
}
function Source({ close }: { close: () => void }) {
  const [html, setHtml] = React.useState(() => el("body").innerHTML)
  return (
    <>
      <DialogHeader>
        <DialogTitle>HTML source</DialogTitle>
        <DialogDescription>For ready-made layouts. Scripts are removed.</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <Textarea aria-label="HTML source" minRows={10} maxRows={16} value={html} onValueChange={setHtml} />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            el("body").innerHTML = clean(html)
            typed()
            close()
          }}
        >
          Apply
        </Button>
      </DialogFooter>
    </>
  )
}

const table = `<table><tbody>${`<tr>${"<td><br></td>".repeat(3)}</tr>`.repeat(3)}</tbody></table><p><br></p>`
const quote = () => format("formatBlock", "blockquote")
const unsubscribe = () => format("insertHTML", '<a href="#unsubscribe">Unsubscribe</a>&nbsp;')
const drive = () => win({ drive: true })
const Line = () => <Separator orientation="vertical" className="mx-1 h-5 self-center! max-sm:hidden" />

const chip = <Button variant="outline" className="gap-1.5! pr-2.5! pl-1.5! max-sm:px-3! max-sm:[&_.deck-badge]:hidden" />
/** The columns of the list, each with its icon, color and an example. */
function MergeTag() {
  useStore()
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={chip} data-hot={tip()?.tag || undefined}>
        <Badge small tone="tag"><TagIcon /></Badge> Merge tag
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} initialFocus={byKeyboard} finalFocus={byKeyboard} className="w-[min(354px,calc(100vw-2rem))] gap-1.5 p-[5px]" onMouseDown={hold}>
        <DeckList>
          {tagNames().map((t) => (
            <DeckRow key={t} badge={<FieldBadge name={t} />} label={sampleOf(t)} onClick={() => (insertTag(t), setOpen(false))}>
              {t}
            </DeckRow>
          ))}
        </DeckList>
      </PopoverContent>
    </Popover>
  )
}
/** A template is one click away. The window shows them in full. */
export function TemplateMenu() {
  useStore()
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={chip}>
        <Badge small><FileTextIcon /></Badge> Template
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} initialFocus={byKeyboard} finalFocus={byKeyboard} className="w-[min(354px,calc(100vw-2rem))] gap-1.5 p-[5px]" onMouseDown={hold}>
        <DeckList className="max-h-[322px] overflow-y-auto overscroll-contain">
          {allTemplates().map((t, i) => (
            <DeckRow key={i} badge={<Badge><FileTextIcon /></Badge>} label={t.task === "mine" ? "My template" : t.task} onClick={() => (setOpen(false), applyTemplate(t))}>
              {t.name}
            </DeckRow>
          ))}
        </DeckList>
        <DeckList className="border-t pt-1.5">
          <DeckRow badge={<Badge><EyeIcon /></Badge>} onClick={() => (setOpen(false), win({ tpl: true, tplFor: -1 }))}>
            See them in full
          </DeckRow>
        </DeckList>
      </PopoverContent>
    </Popover>
  )
}

/** Where the row has to be shorter, the rarest tools move to "More". On narrow screens the tools take their own row. */
const FITS = [1080, 1016, 898]
function useFit() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [level, setLevel] = React.useState(0)
  React.useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setLevel(FITS.filter((w) => e.contentRect.width < w).length))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [])
  return { ref, level }
}

/** One row: what fills the email on the left (`children` and merge tags), the product's text tools on the right. */
export function Toolbar({ children }: { children: React.ReactNode }) {
  const { ref, level } = useFit()
  const stacked = level === 3
  /** A tool that moves to "More" from this level on. */
  const inMore = (from: number) => !stacked && level >= from
  const pick = React.useRef<HTMLInputElement>(null)
  const [source, setSource] = React.useState(false)
  const [on, setOn] = React.useState("")
  React.useEffect(() => {
    const read = () => {
      const n = getSelection()?.anchorNode
      const inside = (n instanceof Element ? n : n?.parentElement)?.closest(".letter.ed")
      setOn(inside ? ["bold", "italic", "underline", "insertUnorderedList", "insertOrderedList"].filter((c) => document.queryCommandState(c)).join(" ") : "")
    }
    document.addEventListener("selectionchange", read)
    return () => document.removeEventListener("selectionchange", read)
  }, [])
  const tool = (label: string, Icon: React.ElementType, run: () => void, cmd = "") => (
    <Hint key={label} label={label}>
      <Button variant="ghost" size="icon" aria-label={label} aria-pressed={cmd ? on.split(" ").includes(cmd) : undefined} className="hover:bg-[rgb(24_24_27/0.045)]! aria-pressed:bg-white! aria-pressed:text-foreground! aria-pressed:shadow-[var(--tool-raised-shadow)]" onClick={run}>
        <Icon />
      </Button>
    </Hint>
  )
  const cmd = (label: string, Icon: React.ElementType, c: string) => tool(label, Icon, () => format(c), c)
  return (
    <WarmTooltipGroup>
    <div ref={ref} className={`flex ${inMore(2) ? "gap-1 [&_[data-wide]]:px-1.5" : "gap-1.5"} ${stacked ? "flex-wrap" : ""}`} onMouseDown={hold}>
    {children}
    <MergeTag />
    <div role="toolbar" aria-label="Text tools" className={`flex min-w-0 items-center gap-0.5 rounded-[11px] bg-(--ctl) p-[3px] shadow-[var(--shadow-control)] ${inMore(2) ? "[&_[data-slot=separator]]:mx-0 " : ""}${stacked ? "w-full flex-wrap" : "flex-1"}`}>
      {cmd("Undo", Undo2Icon, "undo")}
      {cmd("Redo", Redo2Icon, "redo")}
      <Line />
      <Menu label="Font" icon="Font" wide>
        {(close) => FONTS.map(([n, f]) => <Row key={n} style={{ fontFamily: f }} onClick={() => (format("fontName", f), close())}>{n}</Row>)}
      </Menu>
      <Menu label="Text size" icon="Size" wide className="w-36">
        {(close) => SIZES.map(([n, v]) => <Row key={n} onClick={() => (format("fontSize", v), close())}>{n}</Row>)}
      </Menu>
      <Line />
      {cmd("Bold", BoldIcon, "bold")}
      {cmd("Italic", ItalicIcon, "italic")}
      {cmd("Underline", UnderlineIcon, "underline")}
      <Menu label="Colors" icon={<BaselineIcon />} className="w-58 rounded-lg">
        {(close) => (
          <>
            <Swatches title="Text color" colors={COLORS} pick={(c) => (format("foreColor", c), close())} />
            <Swatches title="Highlight" colors={MARKS} pick={(c) => (format("hiliteColor", c), close())} />
          </>
        )}
      </Menu>
      <Line />
      <Menu label="Alignment and indent" icon={<AlignLeftIcon />} className="w-44">
        {(close) => ([["Left", AlignLeftIcon, "justifyLeft"], ["Center", AlignCenterIcon, "justifyCenter"], ["Right", AlignRightIcon, "justifyRight"], ["More indent", IndentIncreaseIcon, "indent"], ["Less indent", IndentDecreaseIcon, "outdent"]] as const).map(([n, I, c]) => <Row key={n} icon={I} onClick={() => (format(c), close())}>{n}</Row>)}
      </Menu>
      {cmd("Bulleted list", ListIcon, "insertUnorderedList")}
      {!inMore(2) && cmd("Numbered list", ListOrderedIcon, "insertOrderedList")}
      {!inMore(1) && tool("Quote", TextQuoteIcon, quote)}
      <Line />
      <Menu label="Insert link" icon={<LinkIcon />} className="w-72" focus>
        {(close) => <Link close={close} />}
      </Menu>
      {!inMore(1) && tool("Unsubscribe link", MailXIcon, unsubscribe)}
      {tool("Attach files", PaperclipIcon, () => pick.current?.click())}
      {!inMore(2) && tool("Attach from Google Drive", HardDriveIcon, drive)}
      <input
        ref={pick}
        id="attach"
        type="file"
        multiple
        hidden
        onChange={(e) => {
          attachBlobs(e.target.files)
          e.target.value = ""
        }}
      />
      <Menu label="More" icon={<EllipsisIcon />} className="w-64">
        {(close) => (
          <>
            {inMore(2) && <Row icon={ListOrderedIcon} onClick={() => (format("insertOrderedList"), close())}>Numbered list</Row>}
            {inMore(1) && <Row icon={TextQuoteIcon} onClick={() => (quote(), close())}>Quote</Row>}
            {inMore(1) && <Row icon={MailXIcon} onClick={() => (unsubscribe(), close())}>Unsubscribe link</Row>}
            {inMore(2) && <Row icon={HardDriveIcon} onClick={() => (close(), drive())}>Attach from Google Drive</Row>}
            <Row icon={StrikethroughIcon} onClick={() => (format("strikeThrough"), close())}>Strikethrough</Row>
            <Row icon={RemoveFormattingIcon} onClick={() => (format("removeFormat"), close())}>Clear formatting</Row>
            <Row icon={TableIcon} onClick={() => (format("insertHTML", table), close())}>Table 3 × 3</Row>
            <Row icon={CodeXmlIcon} onClick={() => (setSource(true), close())}>HTML source</Row>
            <div className="mt-1 border-t px-1.5 pt-2 pb-1">
              <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <OmegaIcon className="size-3.5" /> Special characters
              </p>
              <div className="grid grid-cols-8">
                {SIGNS.map((c) => (
                  <button key={c} type="button" aria-label={`Insert ${c}`} className="h-7 rounded-md outline-none hover:bg-(--menu-highlight) focus-visible:bg-(--menu-highlight)" onClick={() => (format("insertHTML", esc(c)), close())}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </Menu>
      <Dialog open={source} onOpenChange={setSource}>
        <DialogContent className="sm:max-w-2xl">
          <Source close={() => setSource(false)} />
        </DialogContent>
      </Dialog>
    </div>
    </div>
    </WarmTooltipGroup>
  )
}
