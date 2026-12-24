import type * as React from "react"
import { toast } from "sonner"

import { Alert, AlertAction, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle, type AlertVariant } from "@/components/beui/alert"
import { Button } from "@/components/ui/button"

type Options = { text?: string; variant?: AlertVariant; undo?: () => void; top?: boolean }

/** As on the site: the message is gray, only its icon has a color. */
const TONE: Record<AlertVariant, string> = { default: "bg-(--ghost)", info: "bg-(--ghost)", success: "bg-[rgb(68_215_147/0.1)] text-[#08794a]", warning: "bg-[rgb(255_170_60/0.14)] text-warning-text", destructive: "bg-[rgb(255_104_97/0.1)] text-[#bd3232]" }

/** A short message over the page. It leaves by itself or with the close button. */
export const notify = (title: string, { text, variant = "default", undo, top }: Options = {}) =>
  toast.custom(
    (id) => (
      <Alert variant={variant} onOpenChange={() => toast.dismiss(id)} className="gray rounded-[16px] bg-[#f5f5f6]! py-2.5! pr-4 pl-2.5 text-[13px] text-foreground! shadow-[inset_0_0_0_1px_rgb(0_0_0/0.075),0_16px_36px_rgb(24_24_27/0.13)] [&>div]:items-center">
        <AlertIcon className={`mt-0! size-8! rounded-[10px] ${TONE[variant]}`} />
        <AlertContent>
          <AlertTitle>{title}</AlertTitle>
          {text && <AlertDescription>{text}</AlertDescription>}
        </AlertContent>
        {undo && (
          <AlertAction className="pt-0!">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                undo()
                toast.dismiss(id)
              }}
            >
              Undo
            </Button>
          </AlertAction>
        )}
        <AlertClose />
      </Alert>
    ),
    top ? { position: "top-center" } : {}
  )

/** A message that is part of the page. */
export function Note({ icon: Icon, title, children, variant = "info", closable }: { icon?: React.ElementType; title?: string; children?: React.ReactNode; variant?: AlertVariant; closable?: boolean }) {
  return (
    <Alert variant={variant} className={`rounded-[14px] text-[13px] ${variant === "info" ? "bg-(--ctl)! shadow-[var(--shadow-inset)]" : ""}`}>
      <AlertIcon>{Icon && <Icon />}</AlertIcon>
      <AlertContent>
        {title && <AlertTitle>{title}</AlertTitle>}
        {children && <AlertDescription>{children}</AlertDescription>}
      </AlertContent>
      {closable && <AlertClose />}
    </Alert>
  )
}
