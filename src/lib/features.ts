import { AtSignIcon, CalendarClockIcon, ClockIcon, FileTextIcon, InboxIcon, LaptopIcon, ListChecksIcon, MailCheckIcon, MailIcon, MousePointerClickIcon, PencilIcon, RepeatIcon, SendIcon, SignatureIcon, SparklesIcon, SplitIcon, TimerIcon, TrendingUpIcon, UserRoundCheckIcon, UsersIcon, WalletIcon, type IconType } from "@/components/icons"

import { CFG, fmt } from "@/lib/data"

/** Everything that is paid. `plan` is the smallest plan that has the feature, no plan means a separate purchase. */
export type FeatureKey = "ab" | "sig" | "followups" | "clicks" | "schedule" | "autopilot" | "ai" | "verify" | "limit" | "once"
export type Point = [icon: IconType, title: string, text: string]
export type Feature = {
  plan?: "Personal" | "Professional"
  title: string
  /** Two or three points, the most useful one first. */
  points: Point[]
  /** The button. "Get full access" when empty. */
  action?: string
  /** The message after the purchase. "Full access is on" when empty. */
  done?: string
  /** A short looped video or GIF, 16:9. Until it is set, the window shows an empty frame of the same size. */
  media?: string
}

export const FEATURES: Record<FeatureKey, Feature> = {
  ab: {
    plan: "Professional",
    title: "Find the subject people open",
    points: [
      [SplitIcon, "Two subjects, one email", "Part of your list gets the first one, part gets the second."],
      [TrendingUpIcon, "Opens show the winner", "See which subject works better for your people."],
    ],
  },
  sig: {
    plan: "Personal",
    title: "Send emails that are fully yours",
    points: [
      [SignatureIcon, "Your signature comes last", "The “made and sent with Email Marketing” badge is gone."],
      [MailIcon, "In every email", "It also disappears from follow-ups."],
    ],
  },
  followups: {
    plan: "Professional",
    title: "Get replies from people who stayed silent",
    points: [
      [RepeatIcon, "Reminders go out by themselves", "Choose in how many days, and write up to five."],
      [UserRoundCheckIcon, "They stop after a reply", "People who answered do not get the next one."],
      [SparklesIcon, "AI can write them", "Or take a template and change it."],
    ],
  },
  clicks: {
    plan: "Personal",
    title: "See who is interested",
    points: [
      [MousePointerClickIcon, "Every click on a link", "Find out which links people open."],
      [UsersIcon, "Names, not only numbers", "Know who to write to first."],
    ],
  },
  schedule: {
    plan: "Personal",
    title: "Send at the right moment",
    points: [
      [CalendarClockIcon, "Any date and time", "Write today, send tomorrow morning."],
      [LaptopIcon, "No need to be online", "The campaign starts by itself."],
    ],
  },
  autopilot: {
    plan: "Professional",
    title: "Send a little every day",
    points: [
      [TimerIcon, "You set the daily number", "A slow start is safer for a new address."],
      [ClockIcon, "Only in the hours you choose", "For example, from 9 AM to 5 PM."],
      [ListChecksIcon, "Until the list ends", "You do not have to start it again each day."],
    ],
  },
  ai: {
    plan: "Professional",
    title: "Write to each person, not to a list",
    points: [
      [SparklesIcon, "A personal text for everyone", "AI reads each row of your list and writes it."],
      [PencilIcon, "In your own words", "Just say what to mention."],
      [MailCheckIcon, "You see it before sending", "Look through the emails person by person."],
    ],
  },
  verify: {
    plan: "Professional",
    title: "Write only to addresses that exist",
    points: [
      [AtSignIcon, "The whole list is checked", "Find dead addresses before you send."],
      [InboxIcon, "Fewer returned emails", "This helps the rest reach the inbox."],
    ],
  },
  limit: {
    plan: "Professional",
    title: "Send to your whole list",
    points: [
      [SendIcon, "Up to 1,500 emails a day", `With @gmail.com it is ${CFG.google}, the limit set by Google.`],
      [RepeatIcon, "Reminders to those who stay silent", "They go out by themselves and stop after a reply."],
      [SparklesIcon, "AI text for each person", "Based on what is in your list."],
    ],
  },
  once: {
    title: "Send the whole list today",
    points: [], // depends on the list, see oncePoints
    action: "Pay once and send",
    done: "One-time payment is done",
  },
}

export const oncePoints = (list: number, usual: number): Point[] => [
  [SendIcon, `${fmt(Math.min(list, CFG.google))} emails today instead of ${usual}`, list > CFG.google ? `Google allows ${CFG.google} a day, so the other ${fmt(list - CFG.google)} go out later.` : "Nobody on your list is left out."],
  [WalletIcon, "One payment", "This is not a subscription and will not renew."],
  [MailIcon, "Only sending", "Follow-ups, AI and click tracking come with full access."],
]
