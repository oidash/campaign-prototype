import { Tier } from "@/components/common"
import { CircleCheckIcon, ShieldCheckIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { fmt } from "@/lib/data"
import { has, needs, set, useStore } from "@/lib/store"

/** The check of addresses: a banner of its own, the same in the contacts window and in the preview. It is a part of Professional and costs nothing on it.
    The answer belongs to the list, so a list checked in one place is checked in the other. */
export function VerifyPlate({ emails }: { emails: string[] }) {
  const S = useStore()
  const key = emails.join()
  const ok = !!key && S.verified === key
  const n = emails.length
  if (!n) return null
  return (
    <section data-verify className={`banner flex items-center gap-x-4 gap-y-3 rounded-[16px] p-4 max-sm:flex-wrap ${ok ? "is-done" : ""}`}>
      <span aria-hidden className="still-plate grid size-11 shrink-0 place-items-center rounded-[13px] text-[#323232] [&_svg]:size-6">
        <ShieldCheckIcon />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.02em]">
          {ok ? (n === 1 ? "The address exists" : `All ${fmt(n)} addresses exist`) : "Check that every address exists"} <Tier className="bg-white!">Professional</Tier>
        </h3>
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          {ok ? "You can send to the whole list." : <>{has("Professional") && "Free on your plan. "}Emails to dead addresses come back, and mail services trust you less. Clean the list first, and more emails reach the inbox.</>}
        </p>
      </div>
      {ok ? (
        <CircleCheckIcon className="mr-1.5 size-5 shrink-0 text-[var(--success-text)]" />
      ) : (
        <Button variant="outline" data-t="verify" className="shrink-0 bg-white! max-sm:w-full" onClick={() => needs("verify", () => set({ verified: key }))}>
          Check the list
        </Button>
      )}
    </section>
  )
}
