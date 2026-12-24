import { XIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import logo from "@/logo.svg"

/** The badge the product adds to every email on the free plan. Sizes and words are the product's own, the colors are turned to a pale gray. */
export function Branding({ onRemove }: { onRemove?: () => void }) {
  return (
    <div data-branding className="flex w-fit items-center rounded-[10px] border border-[#ededf0] bg-white py-2 pr-3.5 pl-2 has-[button]:pr-2">
      <img src={logo} alt="" width={28} height={28} className="size-7 shrink-0 opacity-45 grayscale" />
      <p className="pl-[9px]">
        <span className="block text-[11px] leading-[14px] text-[#a1a1aa]">made and sent with</span>
        <span className="block text-[13px] leading-[17px] font-bold text-[#8e8e96]">Email Marketing</span>
      </p>
      {onRemove && (
        <Button variant="ghost" size="icon-xs" className="ml-3 text-[#8e8e96]! hover:text-foreground!" aria-label="Remove the Email Marketing badge" onClick={onRemove}>
          <XIcon />
        </Button>
      )}
    </div>
  )
}

/** The line of the "Unsubscribe link" setting, word for word as in the product. It stands in the email itself, so the setting is seen at once. */
export function UnsubscribeLine({ onRemove }: { onRemove?: () => void }) {
  return (
    <div data-unsub className="flex items-center gap-1 text-[13px] text-muted-foreground">
      <p>
        If you don’t want to receive emails from me, <span className="underline underline-offset-2">unsubscribe here</span>.
      </p>
      {onRemove && (
        <Button variant="ghost" size="icon-xs" className="shrink-0 text-[#8e8e96]! hover:text-foreground!" aria-label="Remove the unsubscribe line" onClick={onRemove}>
          <XIcon />
        </Button>
      )}
    </div>
  )
}
