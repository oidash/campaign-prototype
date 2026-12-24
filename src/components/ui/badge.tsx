import { Badge as UiBadge, type BadgeProps } from "@/components/uistacks/badge"

const LOOK = {
  default: { tone: "accent" },
  secondary: { tone: "neutral" },
  outline: { tone: "neutral", variant: "outline" },
  destructive: { tone: "danger" },
} as const
export function Badge({ variant = "default", ...props }: Omit<BadgeProps, "variant" | "tone"> & { variant?: keyof typeof LOOK }) {
  return <UiBadge {...LOOK[variant]} {...props} />
}
