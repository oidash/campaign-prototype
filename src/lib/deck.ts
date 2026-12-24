import type { IconSvgElement } from "@hugeicons/react"
import { AtIcon, Building03Icon, StarIcon, Tag01Icon, UserIcon, UserSquareIcon } from "@hugeicons/core-free-icons"

const FIELDS: Record<string, IconSvgElement> = { Email: AtIcon, "First name": UserIcon, "Last name": UserSquareIcon, Company: Building03Icon, Interest: StarIcon }
export const fieldOf = (name: string) => FIELDS[name] || Tag01Icon

/** The same badge as plain HTML, for tags inside the email text. */
export const badgeHtml = (name: string) => {
  const shapes = fieldOf(name).map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${v}"`).join(" ")}></${tag}>`)
  return `<i class="deck-badge is-tag"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${shapes.join("")}</svg></i>`
}
