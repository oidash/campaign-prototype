import * as React from "react"
import { CheckIcon, FileSpreadsheetIcon, FileTextIcon, HardDriveIcon, ImageIcon, LoaderIcon, TriangleAlertIcon, XIcon } from "@/components/icons"

import { Attachment, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment"
import { Badge } from "@/components/deck"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { DRIVE, LIMITS, plural } from "@/lib/data"
import { attach, attached, detach, previewOf, sizeOf, total, type MailFile } from "@/lib/files"
import { W, useStore, win } from "@/lib/store"

const iconFor = (name: string) => (/\.(png|jpe?g|gif|webp|svg)$/i.test(name) ? ImageIcon : /\.(csv|xlsx?|txt)$/i.test(name) ? FileSpreadsheetIcon : FileTextIcon)

/** One file, the same look everywhere: in the email, in the preview and in the recipients window. */
export function FileCard({ name, note, state = "done", image, icon, children, className }: { name: string; note: string; state?: MailFile["state"]; image?: string; icon?: React.ElementType; children?: React.ReactNode; className?: string }) {
  const Icon = state === "error" ? TriangleAlertIcon : state === "done" ? icon || iconFor(name) : LoaderIcon
  return (
    <Attachment state={state} className={"w-full flex-nowrap " + (className || "")}>
      <AttachmentMedia variant={image && state !== "error" ? "image" : "icon"}>{image && state !== "error" ? <img src={image} alt="" /> : <Icon className={state === "uploading" || state === "processing" ? "animate-spin" : ""} />}</AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle title={name}>{name}</AttachmentTitle>
        <AttachmentDescription className={state === "error" ? "whitespace-normal" : ""}>{note}</AttachmentDescription>
      </AttachmentContent>
      {children && <AttachmentActions>{children}</AttachmentActions>}
    </Attachment>
  )
}

const noteOf = (f: MailFile) => (f.state === "error" ? f.error! : f.state === "uploading" ? "Uploading…" : f.state === "processing" ? (f.from === "drive" ? "Getting it from Google Drive…" : "Checking…") : sizeOf(f.size) + (f.from === "drive" ? " · Google Drive" : ""))

/** Files under the email text. Everyone on the list gets them. */
export function MailFiles() {
  const S = useStore()
  if (!S.files.length) return null
  const n = attached().length
  return (
    <section id="files" aria-label="Attachments" className="mb-3 grid grid-cols-[minmax(0,1fr)] gap-2">
      {n > 0 && (
        <p className="px-1 text-[13px] text-muted-foreground">
          {plural(n, "file", "files")} for everyone · {sizeOf(total())} of {LIMITS.total / 1024 / 1024} MB
        </p>
      )}
      <div className="flex flex-wrap gap-1.5" aria-live="polite">
        {S.files.map((f) => {
          const Icon = f.state === "error" ? TriangleAlertIcon : f.state === "done" ? iconFor(f.name) : LoaderIcon
          const image = f.state === "error" ? undefined : previewOf(f)
          return (
            <button key={f.id} type="button" className={"deck-chip" + (f.state === "error" ? " h-auto! min-h-9 py-1.5 text-left" : "")} title={f.name} aria-label={`Remove ${f.name}`} onClick={() => detach(f.id)}>
              <Badge small alert={f.state === "error"}>{image ? <img src={image} alt="" className="size-full rounded-[inherit] object-cover" /> : <Icon className={f.state === "uploading" || f.state === "processing" ? "animate-spin" : ""} />}</Badge>
              <span className="max-w-52 shrink-0 truncate">{f.name}</span>
              <span className={"font-normal opacity-60 " + (f.state === "error" ? "leading-snug" : "truncate")}>{noteOf(f)}</span>
              <XIcon className="size-[13px]! shrink-0" />
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Drive() {
  const [on, setOn] = React.useState<string[]>([])
  const add = () => {
    win({ drive: false })
    attach(DRIVE.filter((f) => on.includes(f.name)), "drive")
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>Attach from Google Drive</DialogTitle>
        <DialogDescription>Everyone gets the same files. For different files, add a column with Google Drive links to your list.</DialogDescription>
      </DialogHeader>
      <DialogBody className="p-1.5!">
      <ItemGroup className="gap-0.5">
        {DRIVE.map((f) => {
          const picked = on.includes(f.name)
          const Icon = iconFor(f.name)
          return (
            <Item key={f.name} size="sm" variant="outline" aria-pressed={picked} className="w-full cursor-pointer text-left hover:bg-(--menu-highlight) aria-pressed:bg-(--menu-highlight)" render={<button type="button" onClick={() => setOn(picked ? on.filter((x) => x !== f.name) : [...on, f.name])} />}>
              <ItemMedia variant="icon">
                <Icon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{f.name}</ItemTitle>
                <ItemDescription>
                  {sizeOf(f.size)}
                  {f.note && ` · ${f.note}`}
                </ItemDescription>
              </ItemContent>
              {picked && <CheckIcon className="size-4 text-brand" />}
            </Item>
          )
        })}
      </ItemGroup>
      </DialogBody>
      <DialogFooter className="items-center">
        <span className="text-[13px] text-muted-foreground sm:mr-auto">Example files</span>
        <Button disabled={!on.length} onClick={add}>
          <HardDriveIcon /> {on.length ? `Attach ${plural(on.length, "file", "files")}` : "Attach"}
        </Button>
      </DialogFooter>
    </>
  )
}
export function DriveDialog() {
  useStore()
  return (
    <Dialog open={W.drive} onOpenChange={(drive) => win({ drive })}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <Drive />
      </DialogContent>
    </Dialog>
  )
}
