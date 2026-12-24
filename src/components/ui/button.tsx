import * as React from "react"

import { Button as UiButton, type ButtonSize } from "@/components/uistacks/button"
import { IconButton, type IconButtonSize } from "@/components/uistacks/icon-button"

type Props = Omit<React.ComponentProps<typeof UiButton>, "variant" | "size"> & {
  variant?: "default" | "outline" | "secondary" | "tint" | "ghost" | "destructive" | "link"
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm"
}
// As on reactbits.dev there are two kinds: black for the main action, and a quiet one for the rest.
// The quiet one is gray on white and white on gray, see --ctl in styles/site.css.
const LOOK = { default: "primary", outline: "soft", secondary: "soft", tint: "soft", ghost: "ghost", destructive: "outline", link: "ghost" } as const
const ICON = { default: "solid", outline: "soft", secondary: "soft", tint: "soft", ghost: "ghost", destructive: "outline", link: "ghost" } as const
const accent = "[--inverse-fg:var(--on-accent)]"

/** Buttons come from UI Stacks. Icon sizes turn into its IconButton. */
export function Button({ variant = "default", size = "default", className = "", ...props }: Props) {
  if (size.startsWith("icon")) {
    const s: IconButtonSize = size === "icon-xs" ? "xs" : "sm"
    return <IconButton {...(props as React.ComponentProps<typeof IconButton>)} variant={ICON[variant]} size={s} className={`${accent} ${className}`} />
  }
  const extra = variant === "destructive" ? "bg-danger-soft! text-danger-text! shadow-none!" : variant === "link" ? "px-0! text-select-text! hover:underline" : variant === "default" ? accent : ""
  return <UiButton {...props} variant={LOOK[variant]} size={(size === "default" ? "md" : size) as ButtonSize} className={`[&_svg:not([class*=size-])]:size-4 ${extra} ${className}`} />
}
