import * as React from "react"
import { SparklesIcon, HoldIcon } from "@/components/icons"
import { motion, useReducedMotion } from "motion/react"

import { Bubble } from "@/components/bubble"
import { Badge } from "@/components/deck"
import { W, endHint, useStore, win } from "@/lib/store"

/** A bubble without an action: how to move a tag, and what AI can do with the text.
    It lights up its tag or button, scrolls with the page and leaves after a few seconds. */
export function Hint() {
  const S = useStore()
  const h = W.hint
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number; left: number; top: number; w: number; h: number; r: string } | null>(null)
  const ai = h?.id === "ai"
  const [above, setAbove] = React.useState(false)
  const place = () => {
    const box = ref.current
    if (!h || !box) return
    const at = h.at()
    if (!at?.isConnected) return endHint()
    const col = box.offsetParent!.getBoundingClientRect()
    const a = at.getBoundingClientRect()
    const next = {
      x: Math.max(0, Math.min(a.left - col.left, col.width - box.offsetWidth)),
      y: (above ? a.top - 8 - box.offsetHeight : a.bottom + 8) - col.top,
      left: a.left - col.left,
      top: a.top - col.top,
      w: a.width,
      h: a.height,
      r: getComputedStyle(at).borderRadius,
    }
    setPos((p) => (p && JSON.stringify(p) === JSON.stringify(next) ? p : next))
  }
  React.useLayoutEffect(place)
  React.useEffect(() => {
    if (!h) return (setAbove(false), setPos(null))
    const ro = new ResizeObserver(place)
    ro.observe(document.getElementById("col")!)
    let timer = 0
    const at = h.at()
    const scroll = document.getElementById("scroll")!
    const bar = scroll.getBoundingClientRect().bottom - document.getElementById("bar")!.getBoundingClientRect().top
    // On a low screen the AI block stands under the Send bar. The page moves up a little, but never so far that the text being written goes away.
    if (at) {
      const need = at.getBoundingClientRect().bottom + 60 - (scroll.getBoundingClientRect().bottom - bar)
      const caret = getSelection()
      const line = caret?.rangeCount && caret.anchorNode?.parentElement?.closest("#body") ? caret.getRangeAt(0).getBoundingClientRect().top || document.getElementById("body")!.getBoundingClientRect().top : Infinity
      const room = line - need > scroll.getBoundingClientRect().top + 16 && scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop >= need
      // Where the page cannot move, the bubble stands over its button instead of under it.
      setAbove(need > 0 && need < 120 && !(ai && room))
      if (ai && need > 0 && room) scroll.scrollBy({ top: need, behavior: reduce ? "auto" : "smooth" })
    }
    // A template is chosen in the tools under the email, so the start of the text can be above the screen.
    if (!ai && at) {
      const up = at.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 120
      if (up < -80) scroll.scrollBy({ top: up, behavior: reduce ? "auto" : "smooth" })
    }
    // The time starts when the person can see the hint.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || timer) return
        win({ hintSeen: true })
        timer = window.setTimeout(() => endHint(), 7000)
      },
      { root: scroll, rootMargin: `0px 0px -${Math.round(bar)}px 0px` }
    )
    if (at) io.observe(at)
    return () => (ro.disconnect(), io.disconnect(), clearTimeout(timer))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h])
  if (!h) return null
  return (
    <>
      {pos && !(ai && S.hide) && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute z-10"
          style={{ left: pos.left, top: pos.top, width: pos.w, height: pos.h, borderRadius: pos.r }}
          initial={{ boxShadow: "0 0 0 0px rgb(68 89 138 / 0)" }}
          animate={{ boxShadow: reduce ? "0 0 0 2px rgb(68 89 138 / 0.45)" : ["0 0 0 0px rgb(68 89 138 / 0.5)", "0 0 0 5px rgb(68 89 138 / 0.12)", "0 0 0 2px rgb(68 89 138 / 0.4)"] }}
          transition={{ duration: reduce ? 0 : 0.9 }}
        />
      )}
      <Bubble
        ref={ref}
        key={h.id}
        data-hint={h.id}
        data-above={above || undefined}
        style={pos ? { left: pos.x, top: pos.y } : { visibility: "hidden" }}
        icon={
          <Badge small tone={ai ? "ai" : "tag"}>
            {ai ? (
              <SparklesIcon />
            ) : (
              <motion.span className="flex" animate={reduce ? { x: 0 } : { x: [0, 3, -1, 0] }} transition={{ duration: 1.1, delay: 0.5, repeat: 2, repeatDelay: 0.5 }}>
                <HoldIcon />
              </motion.span>
            )}
          </Badge>
        }
        onClose={() => endHint(h.id)}
      >
        {h.text}
      </Bubble>
    </>
  )
}
