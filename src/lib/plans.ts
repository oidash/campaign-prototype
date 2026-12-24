import { ActivityIcon, AtSignIcon, BellIcon, BookUserIcon, CalendarClockIcon, ChartColumnIcon, CodeXmlIcon, EyeIcon, FileTextIcon, FilesIcon, FlameIcon, HelpIcon, HistoryIcon, ListChecksIcon, MailIcon, MailXIcon, MegaphoneIcon, MousePointerClickIcon, PencilIcon, RepeatIcon, SearchIcon, ShieldCheckIcon, SignatureIcon, SparklesIcon, SplitIcon, TagIcon, TimerIcon, TrendingUpIcon, UserPlusIcon, UsersIcon, ZapIcon, type IconType } from "@/components/icons"

import type { FeatureKey } from "@/lib/features"
import type { Plan } from "@/lib/store"

/* Prices, features and answers are those of the product: marketing.email/pricing
   and documentation.merge.email/web-app/pricing. A year costs ten months. */
type Price = { month: number; year: number }
/** `key` is the feature that leads here from the campaign, so that its line can be highlighted. `note` is the small print. */
export type Line = { icon: IconType; text: string; key?: FeatureKey; note?: string }
export type PlanInfo = { name: Plan; price: Price; lines: Line[]; /** Not on the card: there it appears only for the person who came for it. */ more?: Line[] }

/* A card has only what people pay for: the daily limit, the badge in the email, clicks, follow-ups, AI. Everything else is in COMPARE. */
export const PLANS: PlanInfo[] = [
  {
    name: "Free",
    price: { month: 0, year: 0 },
    lines: [
      { icon: MailIcon, text: "50 emails a day" },
      { icon: TagIcon, text: "Merge tags" },
      { icon: EyeIcon, text: "Open tracking" },
    ],
  },
  {
    name: "Personal",
    price: { month: 5.99, year: 59.9 },
    lines: [
      { icon: MailIcon, text: "250 emails a day" },
      { icon: SignatureIcon, text: "No Email Marketing badge", key: "sig" },
      { icon: MousePointerClickIcon, text: "Click tracking", key: "clicks" },
      { icon: CalendarClockIcon, text: "Scheduled sending", key: "schedule" },
    ],
  },
  {
    name: "Professional",
    price: { month: 8.99, year: 89.9 },
    lines: [
      { icon: MailIcon, text: "1,500 emails a day", note: "500 from @gmail.com", key: "limit" },
      { icon: RepeatIcon, text: "Automated follow-ups", key: "followups" },
      { icon: SparklesIcon, text: "AI text for each person", key: "ai" },
      { icon: TimerIcon, text: "Autopilot", key: "autopilot" },
    ],
    more: [
      { icon: SplitIcon, text: "A/B subject tests", key: "ab" },
      { icon: ShieldCheckIcon, text: "Email verification", key: "verify" },
    ],
  },
]

type Cell = boolean | string
export const COMPARE: { title: string; rows: (Line & { cells: [Cell, Cell, Cell] })[] }[] = [
  {
    title: "Sending",
    rows: [
      { icon: MailIcon, text: "Emails per day", key: "limit", cells: ["50", "250", "1,500"], note: "Google allows 500 a day from a free Gmail address" },
      { icon: MegaphoneIcon, text: "Campaigns", cells: ["Unlimited", "Unlimited", "Unlimited"] },
      { icon: CalendarClockIcon, text: "Schedule for later", key: "schedule", cells: [false, true, true] },
      { icon: ZapIcon, text: "Fixed or random delay between emails", cells: [false, true, true] },
      { icon: TimerIcon, text: "Autopilot", key: "autopilot", cells: [false, false, true] },
      { icon: RepeatIcon, text: "Automated follow-ups", key: "followups", cells: [false, false, "Up to 5"] },
      { icon: ListChecksIcon, text: "Google Forms autoresponder", cells: [false, false, true] },
    ],
  },
  {
    title: "Emails and contacts",
    rows: [
      { icon: TagIcon, text: "Merge tags", cells: [true, true, true] },
      { icon: FileTextIcon, text: "Saved templates", cells: ["3", "Unlimited", "Unlimited"] },
      { icon: BookUserIcon, text: "Contact lists", cells: ["1", "Unlimited", "Unlimited"] },
      { icon: SearchIcon, text: "Find new contacts", cells: ["$0.09 each", "$0.09 each", "$0.09 each"] },
      { icon: SignatureIcon, text: "No Email Marketing branding", key: "sig", cells: [false, true, true] },
      { icon: PencilIcon, text: "AI email writing", cells: [true, true, true] },
      { icon: SparklesIcon, text: "AI text for each person", key: "ai", cells: [false, false, true] },
      { icon: SplitIcon, text: "A/B subject tests", key: "ab", cells: [false, false, true] },
      { icon: AtSignIcon, text: "AI contact segments", cells: [false, false, true] },
    ],
  },
  {
    title: "Results",
    rows: [
      { icon: EyeIcon, text: "Open tracking", cells: [true, true, true] },
      { icon: MousePointerClickIcon, text: "Click tracking", key: "clicks", cells: [false, true, true] },
      { icon: HistoryIcon, text: "Campaign history", cells: ["3 days", "Unlimited", "Unlimited"] },
      { icon: ChartColumnIcon, text: "Account analytics", cells: [false, true, true] },
      { icon: ActivityIcon, text: "Real-time recipient activity", cells: [false, true, true] },
      { icon: BellIcon, text: "Push notifications", cells: [false, true, true] },
    ],
  },
  {
    title: "Deliverability",
    rows: [
      { icon: MailXIcon, text: "Unsubscribe management", cells: [true, true, true] },
      { icon: ShieldCheckIcon, text: "Email verification", key: "verify", cells: [false, false, true] },
      { icon: FlameIcon, text: "Email warm-up", cells: [false, false, true] },
      { icon: TrendingUpIcon, text: "Deliverability hub", cells: [false, false, true] },
    ],
  },
  {
    title: "Team and support",
    rows: [
      { icon: UserPlusIcon, text: "Team seats", cells: [false, "Up to 99", "Up to 99"] },
      { icon: FilesIcon, text: "Shared team templates", cells: [false, true, true] },
      { icon: ChartColumnIcon, text: "Team analytics", cells: [false, false, true] },
      { icon: CodeXmlIcon, text: "API keys and webhooks", cells: [false, false, true] },
      { icon: HelpIcon, text: "Support", cells: [false, "Priority", "Premium"] },
    ],
  },
]

export const QUESTIONS: [string, string][] = [
  ["How do I cancel my subscription?", "You can cancel at any time right from your subscription page. If you cancel before the end of your subscription period, you can still use the paid features up to its last day."],
  ["How do I update my subscription?", "Right from your subscription page, at any time. You are charged or credited for the price difference with the new subscription."],
  ["What is your refund policy?", "If you cancel within 30 days of the purchase, you can get a full refund. Write to our support team at contact@merge.email."],
  ["Is it included in my Google Workspace plan?", "No. Email Marketing is not made by Google, so your Google Workspace subscription does not cover it."],
  ["What forms of payment do you accept?", "Any major credit card, Google Pay and Apple Pay. We do not support PayPal."],
]
