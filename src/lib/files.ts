import { notify } from "@/components/notify"

import { LIMITS } from "@/lib/data"
import { S, up } from "@/lib/store"

export type MailFile = { id: number; name: string; size: number; state: "uploading" | "processing" | "done" | "error"; from: "computer" | "drive"; error?: string }

// Picture previews live only while the page is open, so they are not part of the draft.
const previews = new Map<number, string>()
export const previewOf = (f: MailFile) => previews.get(f.id)
export const sizeOf = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`.replace(".0 ", " "))
export const attached = () => S.files.filter((f) => f.state !== "error")
export const total = () => attached().reduce((n, f) => n + f.size, 0)
/** Files of one person: Google Drive links from the Attachment column of the list. */
export const ownFiles = (cell = "") => cell.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)

let ids = 0
const patch = (id: number, p: Partial<MailFile>) => {
  const f = S.files.find((x) => x.id === id)
  if (!f) return
  Object.assign(f, p)
  up()
}
/** Limits are the ones from the product help: 10 files, 5 MB each, 25 MB in total. */
const problem = (size: number) =>
  size > LIMITS.file
    ? `${sizeOf(size)}, the limit is ${sizeOf(LIMITS.file)}. Put a Google Drive link in the text instead.`
    : attached().length >= LIMITS.count
      ? `Not attached: an email can have up to ${LIMITS.count} files.`
      : total() + size > LIMITS.total
        ? `Not attached: all files together can be up to ${sizeOf(LIMITS.total)}.`
        : ""
export const attach = (list: { name: string; size: number; blob?: File }[], from: MailFile["from"]) => {
  for (const { name, size, blob } of list) {
    const id = Date.now() * 100 + (ids++ % 100)
    const error = problem(size)
    if (blob && /^image\/(png|jpeg|gif|webp)$/.test(blob.type)) previews.set(id, URL.createObjectURL(blob))
    S.files.push({ id, name, size, from, error, state: error ? "error" : from === "drive" ? "processing" : "uploading" })
    if (error) continue
    if (from === "computer") setTimeout(() => patch(id, { state: "processing" }), 900)
    setTimeout(() => patch(id, { state: "done" }), 1500)
  }
  S.saved = false
  up()
}
export const detach = (id: number) => {
  const i = S.files.findIndex((f) => f.id === id)
  if (i < 0) return
  const [f] = S.files.splice(i, 1)
  up()
  if (f.state === "error") return
  notify("File removed", {
    undo: () => {
      S.files.splice(i, 0, { ...f, state: "done" })
      up()
    },
  })
}
export const attachBlobs = (l: FileList | null) => attach([...(l || [])].map((blob) => ({ name: blob.name, size: blob.size, blob })), "computer")
