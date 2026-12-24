import * as React from "react"
import { SparklesIcon, TagIcon } from "@/components/icons"

import { Bubble } from "@/components/bubble"
import { Badge } from "@/components/deck"
import { Button } from "@/components/ui/button"
import { set, tip, useStore } from "@/lib/store"

const mark = (r: Range | null) => {
  if (!("highlights" in CSS)) return
  if (r) CSS.highlights.set("tip", new Highlight(r))
  else CSS.highlights.delete("tip")
}

/** One small bubble next to the words or the field it is about. It scrolls with the page and never takes the focus. */
export function Tips() {
  const S = useStore()
  // The list of recipients opens over the email, so the tips wait until it is closed.
  const [picking, setPicking] = React.useState(false)
  React.useEffect(() => {
    const read = () => setPicking(!!document.activeElement?.closest("#b-to"))
    const later = () => setTimeout(read)
    document.addEventListener("focusin", read)
    document.addEventListener("focusout", later)
    return () => {
      document.removeEventListener("focusin", read)
      document.removeEventListener("focusout", later)
    }
  }, [])
  const t = picking ? null : tip()
  const ref = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null)
  const place = () => {
    const at = t?.at()
    const box = ref.current
    if (!at || !box) return mark(null), setPos(null)
    mark(at instanceof Range ? at : null)
    const col = box.parentElement!.getBoundingClientRect()
    // For a paragraph the bubble stands after its last word, not at the edge of the page.
    const inText = at instanceof Range || !!at.closest("#body")
    const r = document.createRange()
    if (at instanceof Element) r.selectNodeContents(at)
    const a = at instanceof Range ? at.getBoundingClientRect() : (inText ? r : at).getBoundingClientRect()
    const line = at instanceof Range ? at.startContainer.parentElement!.closest("p, li, div")! : at
    const end = document.createRange()
    end.selectNodeContents(line)
    const after = (inText || at.id === "subject" ? end.getBoundingClientRect().right : a.right) + 12
    const room = col.right - 16 - box.offsetWidth
    const beside = (inText || at.id === "subject" || !!at.closest("#b-fu")) && after <= room
    const x = Math.max(8, Math.min(beside ? after : a.left, room)) - col.left
    const y = (beside ? a.top + a.height / 2 - box.offsetHeight / 2 : a.bottom + 6) - col.top
    setPos((p) => (p && Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1 ? p : { x, y }))
  }
  React.useLayoutEffect(place)
  React.useEffect(() => {
    const ro = new ResizeObserver(() => place())
    ro.observe(document.getElementById("col")!)
    return () => ro.disconnect()
  })
  if (!t) return null
  return (
    <Bubble
      ref={ref}
      key={t.id}
      data-tip={t.id}
      className="z-10!"
      style={pos ? { left: pos.x, top: pos.y } : { visibility: "hidden" }}
      icon={<Badge small tone={t.tag ? "tag" : "ai"}>{t.tag ? <TagIcon /> : <SparklesIcon />}</Badge>}
      action={
        <Button size="sm" variant="secondary" className="shrink-0" onClick={t.run}>
          {t.label}
        </Button>
      }
      onClose={() => set({ skip: { ...S.skip, ["tip-" + t.id]: true } })}
    >
      {t.text}
    </Bubble>
  )
}
