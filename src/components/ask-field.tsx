import * as React from "react"

import { badge, tagNames } from "@/lib/store"

const TAG = /\{([^{}]+)\}/
/** "about {Company}" becomes text and badges, the same ones as in the email. */
const build = (value: string) => {
  const f = document.createDocumentFragment()
  value.split(/(\{[^{}]+\})/).forEach((part) => {
    const name = part.match(TAG)?.[1]
    f.append(name && tagNames().includes(name) ? chip(name) : part)
  })
  return f
}
const chip = (name: string) => {
  const t = document.createElement("template")
  t.innerHTML = badge(name)
  const e = t.content.firstChild as HTMLElement
  e.draggable = false
  e.style.cursor = "default"
  return e
}
/** Back to plain text: AI gets the names of the columns in braces. */
const read = (n: Node): string =>
  n instanceof HTMLElement && n.dataset.t ? `{${n.dataset.t}}` : n.nodeName === "BR" ? "\n" : n instanceof Text ? n.data.replace(/\u00a0/g, " ") : [...n.childNodes].map(read).join("")
const valueOf = (e: HTMLElement) => {
  const v = read(e)
  return v.trim() ? v : ""
}
const caret = (r: Range) => {
  const s = getSelection()!
  s.removeAllRanges()
  s.addRange(r)
}
/** A name typed by hand turns into a badge as soon as the brace is closed. */
const swapTyped = (box: HTMLElement) => {
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const n = walk.currentNode as Text
    const m = n.data.match(TAG)
    if (!m || n.parentElement?.closest(".tag") || !tagNames().includes(m[1])) continue
    const r = document.createRange()
    r.setStart(n, m.index!)
    r.setEnd(n, m.index! + m[0].length)
    r.deleteContents()
    const e = chip(m[1])
    r.insertNode(e)
    r.setStartAfter(e)
    r.collapse(true)
    caret(r)
    return
  }
}

export type AskHandle = { put: (name: string) => void; focusEnd: () => void }
/** The request to AI in the person's own words. Columns stand in it as badges, never as {symbols}. */
export function AskField({ id, value, onValueChange, disabled, placeholder, labelledBy, toolbar, ref }: { id: string; value: string; onValueChange: (v: string) => void; disabled?: boolean; placeholder: string; labelledBy: string; toolbar?: React.ReactNode; ref?: React.Ref<AskHandle> }) {
  const box = React.useRef<HTMLDivElement>(null)
  /** Where the cursor was, so a badge pressed below lands there. */
  const last = React.useRef<Range | null>(null)
  React.useLayoutEffect(() => {
    if (valueOf(box.current!) !== value) box.current!.replaceChildren(build(value))
  }, [value])
  React.useEffect(() => {
    const keep = () => {
      const s = getSelection()
      if (s?.rangeCount && box.current?.contains(s.anchorNode)) last.current = s.getRangeAt(0).cloneRange()
    }
    document.addEventListener("selectionchange", keep)
    return () => document.removeEventListener("selectionchange", keep)
  }, [])
  const end = () => {
    const r = document.createRange()
    r.selectNodeContents(box.current!)
    r.collapse(false)
    return r
  }
  const changed = () => onValueChange(valueOf(box.current!))
  const focusEnd = () => {
    box.current!.focus()
    caret(end())
  }
  React.useImperativeHandle(ref, () => ({
    focusEnd,
    put: (name) => {
      const e = box.current!
      const r = last.current && e.contains(last.current.startContainer) ? last.current : end()
      e.focus()
      r.deleteContents()
      const start = document.createRange()
      start.selectNodeContents(e)
      start.setEnd(r.startContainer, r.startOffset)
      const before = read(start.cloneContents())
      const space = document.createTextNode(" ")
      const f = document.createDocumentFragment()
      if (before && !/\s$/.test(before)) f.append(" ")
      f.append(chip(name), space)
      r.insertNode(f)
      r.setStart(space, 1)
      r.collapse(true)
      caret(r)
      last.current = r.cloneRange()
      changed()
    },
  }))
  return (
    <div
      className={`flex flex-col rounded-lg bg-(--field) p-1 shadow-[var(--shadow-control)] has-[[role=textbox]:focus-visible]:ring-1 has-[[role=textbox]:focus-visible]:ring-[var(--select)] ${disabled ? "cursor-not-allowed opacity-50" : "cursor-text"}`}
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget || disabled) return
        e.preventDefault()
        focusEnd()
      }}
    >
      <div
        ref={box}
        id={id}
        role="textbox"
        aria-multiline
        aria-labelledby={labelledBy}
        aria-placeholder={placeholder}
        aria-disabled={disabled || undefined}
        data-ph={placeholder}
        data-empty={value ? undefined : ""}
        contentEditable={!disabled}
        suppressContentEditableWarning
        className="ask-field max-h-44 min-h-[64px] overflow-y-auto px-2 pt-2 pb-1 text-sm leading-7 wrap-anywhere whitespace-pre-wrap text-fg outline-none max-sm:text-base"
        onInput={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing) swapTyped(e.currentTarget)
          changed()
        }}
        onPaste={(e) => {
          e.preventDefault()
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"))
        }}
        onDrop={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return
          e.preventDefault()
          document.execCommand("insertLineBreak")
        }}
      />
      {toolbar && <div className="flex h-8 shrink-0 items-center">{toolbar}</div>}
    </div>
  )
}
