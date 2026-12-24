import * as React from "react"
import { InfoIcon } from "@/components/icons"

/** The rule of the site: the title stands on the gray, the work under it on a white well. */
export const Block = ({ title, end, rows, children }: { title: React.ReactNode; end?: React.ReactNode; rows?: boolean; children: React.ReactNode }) => (
  <section>
    <div className="flex min-h-8 items-center justify-between gap-2 px-2.5 pb-1 text-[13px] text-muted-foreground">
      <h3 className="flex items-center gap-2 font-medium">{title}</h3>
      {end}
    </div>
    <div className={rows ? "well p-1" : "well grid grid-cols-[minmax(0,1fr)] gap-3 p-3"}>{children}</div>
  </section>
)

/** Something good to know: a small icon and a line on a light gray patch. */
export const Strip = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-start gap-2 rounded-[11px] bg-[rgb(24_24_27/0.045)] px-3 py-2 text-[13px] leading-[18px] text-muted-foreground">
    <InfoIcon className="mt-px size-4 shrink-0" />
    <p className="min-w-0">{children}</p>
  </div>
)
