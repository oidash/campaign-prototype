import * as React from "react"
import { toast } from "sonner"
import { PlayIcon } from "@/components/icons"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { FEATURES, oncePoints, type FeatureKey } from "@/lib/features"
import { W, buy, cap, good, useStore, win } from "@/lib/store"

type Host = "prev" | "rec" | "root"
const current = (): Host => (W.prev ? "prev" : W.rec ? "rec" : "root")

function Media({ src }: { src?: string }) {
  const box = "aspect-video w-full rounded-[18px] bg-white object-cover shadow-[var(--shadow-inset)]"
  if (!src)
    return (
      <div data-slot="media" className={`${box} grid place-items-center`}>
        <span className="grid size-12 place-items-center rounded-[14px] bg-[#f5f5f6] shadow-[var(--shadow-control)]">
          <PlayIcon className="size-5 fill-current" />
        </span>
      </div>
    )
  if (/\.(gif|webp|png|jpe?g)$|^data:image/i.test(src)) return <img data-slot="media" src={src} alt="" className={box} />
  return <video data-slot="media" src={src} autoPlay loop muted playsInline className={box} />
}

/** One window for every paid feature: what it gives, without the price. Rendered inside whichever window is open, so that windows stack correctly. */
export function FeatureDialog({ host }: { host: Host }) {
  useStore()
  const last = React.useRef<FeatureKey>("ai") // keeps the text in place while the window fades out
  if (W.buy) last.current = W.buy
  // An older message must not cover the button of this window.
  React.useEffect(() => {
    if (W.buy) toast.dismiss()
  }, [W.buy])
  const key = last.current
  const f = FEATURES[key]
  const points = key === "once" ? oncePoints(good().length, cap()) : f.points
  return (
    <Dialog open={!!W.buy && current() === host} onOpenChange={(o) => !o && win({ buy: "", after: null })}>
      <DialogContent id="feature" className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-w-[30rem] [&>[data-slot=dialog-close]]:top-[13px] [&>[data-slot=dialog-close]]:right-[13px] [&>[data-slot=dialog-close]]:size-9 [&>[data-slot=dialog-close]]:rounded-[11px] [&>[data-slot=dialog-close]]:bg-[rgb(12_12_14/0.78)] [&>[data-slot=dialog-close]]:text-white!">
        <Media src={f.media} />
        <div className="grid gap-5 px-4.5 pt-5.5 pb-6">
          <DialogTitle className="text-2xl leading-[1.2] tracking-[-0.045em] text-balance text-foreground">{f.title}</DialogTitle>
          <DialogDescription render={<ul />} className="grid gap-3.5 leading-normal">
            {points.map(([Icon, title, text]) => (
              <li key={title} className="flex gap-3">
                <Icon className="mt-0.5 size-4.5 shrink-0" />
                <span className="grid">
                  <span className="text-[15px] font-medium tracking-[-0.025em] text-foreground">{title}</span>
                  {text}
                </span>
              </li>
            ))}
          </DialogDescription>
        </div>
        <Button data-t="buy" size="lg" className="h-[46px] w-full rounded-[18px]! text-sm!" onClick={buy}>
          {f.action || "Get full access"}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
