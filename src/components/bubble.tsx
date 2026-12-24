import * as React from "react"
import { XIcon } from "@/components/icons"

import { Button } from "@/components/ui/button"

/** The one look of everything that points something out by itself: an icon in a square, a few words, one action, a cross.
    There is no arrow. A soft light patch under the bubble blurs what is behind it and draws the eye. */
export const Bubble = React.forwardRef<HTMLDivElement, { icon: React.ReactNode; action?: React.ReactNode; onClose: () => void } & React.ComponentProps<"div">>(function Bubble({ icon, action, onClose, children, className = "", ...props }, ref) {
  return (
    <div ref={ref} role="status" className={`absolute top-0 left-0 z-20 w-max max-w-full animate-in duration-200 fade-in zoom-in-95 ${className}`} {...props}>
      <span aria-hidden className="bubble-light" />
      <div className="relative flex h-10 items-center gap-2 rounded-[13px] bg-white pr-1 pl-1.5 text-[13px] font-medium tracking-[-0.01em] shadow-[var(--menu-shadow)]">
        {icon}
        <span className="min-w-0 truncate">{children}</span>
        {action}
        <Button size="icon-sm" variant="ghost" className={`shrink-0 ${action ? "-ml-1.5" : "-ml-1"}`} aria-label="Hide this tip" onClick={onClose}>
          <XIcon />
        </Button>
      </div>
    </div>
  )
})
