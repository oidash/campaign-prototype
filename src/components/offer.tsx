import { DialogBody } from "@/components/ui/dialog"
import { RadioGroup } from "@/components/uistacks/radio-group"
import { useIsMobile } from "@/hooks/use-mobile"
import { CFG, fmt } from "@/lib/data"
import { cap, good, set, useStore } from "@/lib/store"

const options = (plan: string) => {
  const g = good().length
  const t = Math.min(g, CFG.google)
  return [
    { v: "once", title: `Send ${g > t ? fmt(t) : `all ${fmt(g)}`} today`, price: `$${CFG.once} once`, note: `No subscription, only sending${g > t ? `. Google allows ${CFG.google} a day, the rest wait` : ""}` },
    { v: "plan", title: "Professional", price: `${CFG.proPrice} a month`, note: `${g > CFG.google ? `Up to 1,500 a day (${CFG.google} from @gmail.com), follow-ups` : "Follow-ups"} and AI. Billed yearly` },
    { v: "free", title: `Send ${cap()} today`, price: plan === "Free" ? "Free" : "In your plan", note: `${fmt(g - cap())} people will not get the email` },
  ]
}
/** The choice stands only in the preview, right above the button that pays: one block as wide as the window.
    On a phone the notes are left out, so that the email keeps its place. */
export function OfferCards() {
  const S = useStore()
  const mobile = useIsMobile()
  return (
    <DialogBody id="offer-cards" className="mt-1.5 grid shrink-0 gap-2.5 p-3!">
      <p className="px-1 text-[13px] font-medium">
        {S.plan} sends {cap()} a day. How to send all {fmt(good().length)}?
      </p>
      <RadioGroup
        layout="cards"
        size="sm"
        orientation={mobile ? "vertical" : "horizontal"}
        aria-label="How to send"
        className={mobile ? "[&_[role=radio]]:py-2 [&_[role=radiogroup]]:gap-1.5" : "[&_[role=radio]]:items-start [&_[role=radiogroup]]:flex-nowrap [&_[role=radiogroup]]:gap-2"}
        value={S.pay}
        onValueChange={(pay) => set({ pay })}
        options={options(S.plan).map((o) => ({ value: o.v, label: o.title, meta: o.price, description: mobile ? undefined : o.note }))}
      />
    </DialogBody>
  )
}
