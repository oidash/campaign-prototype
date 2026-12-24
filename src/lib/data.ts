export type Contact = Record<string, string>
export type Template = { name: string; task: string; subject: string; ps?: string[]; html?: string }

// Prices and limits used on the screen. The one-time price is an example.
export const CFG = { free: 50, personal: 250, google: 500, once: 3, personalPrice: "$4.99", proPrice: "$7.49" }

const MB = 1024 * 1024
// Attachment limits from the product help.
export const LIMITS = { count: 10, file: 5 * MB, total: 25 * MB }
export const DRIVE = [
  { name: "Price list 2026.pdf", size: 1.2 * MB, note: "" },
  { name: "Case study", size: 0.6 * MB, note: "Google Doc, sent as PDF" },
  { name: "Product photo.jpg", size: 2.3 * MB, note: "" },
  { name: "Full catalog.pdf", size: 8.4 * MB, note: "" },
]

const F = "Emma Liam Olivia Noah Ava Lucas Mia Ethan Sofia Mason Chloe Leo Nora Owen Ruby Felix Isla Hugo Clara Max".split(" ")
const L = "Hart Bennett Cole Reyes Novak Ellis Park Silva Quinn Weber Moss Lind".split(" ")
const C = ["Fernway", "Oak & Rye", "Bluepost", "Marlow Foods", "Tidehouse", "Pine Labs", "Copperline", "Sunday Works", "Halden", "Verdant"]
const I = ["packaging design", "a new website", "a product launch", "brand photography", "a trade show stand"]

export const people = (k: number): Contact[] =>
  Array.from({ length: k }, (_, i) => {
    const f = F[i % 20]
    const l = L[(i * 5 + Math.floor(i / 20)) % 12]
    return { Email: `${f}.${l}${i > 59 ? i : ""}@example.com`.toLowerCase(), "First name": f, "Last name": l, Company: C[i % 10], Interest: I[i % 5] }
  })

export const COLS = ["Email", "First name", "Last name", "Company", "Interest"]
export const SOURCES = { clients: { name: "Clients 2026", k: 180 }, event: { name: "Event guests", k: 42 } }
export const loadSource = (key: keyof typeof SOURCES) => {
  const all = people(222)
  const r = key === "event" ? all.slice(180) : all.slice(0, 180)
  if (key === "clients") {
    r[3].Email = "noah.weber@example"
    r[17].Email = "hugo.silva@@example.com"
  }
  return r
}

const FN = "{{First name}}"
const CO = "{{Company}}"
export const TEMPLATES: Template[] = [
  { name: "Spring outreach", task: "mine", subject: `Hello ${FN}`, ps: [`Hi ${FN},`, `I noticed that ${CO} is growing, and I would love to show you how we could help.`, "Would you have 15 minutes this week for a call?", "Best,<br>Alex"] },
  { name: "Monthly newsletter", task: "mine", subject: "What is new at Northlight", ps: [`Hi ${FN},`, "Here are three things we finished this month, and one we are starting next.", "Reply if you want to hear more about any of them.", "Alex"] },
  { name: "First introduction", task: "Sales", subject: `An idea for ${CO}`, ps: [`Hi ${FN},`, `I work with teams like ${CO} on their campaigns and have one idea that may be useful to you.`, "Can I send it over in a short email?", "Best,<br>Alex"] },
  { name: "Webinar invitation", task: "Events", subject: `${FN}, you are invited`, ps: [`Hi ${FN},`, "We are running a 40-minute online session next Thursday with time for questions.", "Reply to this email and I will send you the link.", "See you there,<br>Alex"] },
  { name: "Payment reminder", task: "Payments", subject: `Invoice reminder for ${CO}`, ps: [`Hi ${FN},`, `A quick reminder that the last invoice for ${CO} is still open.`, "If you have already paid, please ignore this email. If something is unclear, just reply.", "Thank you,<br>Alex"] },
  { name: "Thank you note", task: "After a meeting", subject: `Thank you, ${FN}`, ps: [`Hi ${FN},`, "Thank you for your time today. I wrote down what we agreed and will send the details tomorrow.", "If I missed anything, reply here.", "Best,<br>Alex"] },
]

export const GOALS: Record<string, string[]> = {
  "Introduce my service": ["A quick introduction", `I help teams like ${CO} run campaigns without extra software.`, "Would a 15-minute call this week work for you?"],
  "Invite to an event": ["You are invited", "We are hosting a small online session next Thursday and I would like to see you there.", "Reply to this email and I will send you the link."],
  "Remind about payment": [`Invoice for ${CO}`, `The last invoice for ${CO} is still open.`, "Could you let me know when we can expect the payment?"],
  "Share news": ["Something new from us", "We have just finished a project I think you will find useful.", "Would you like me to send you the details?"],
}
/** Two more ways to say the same, so that there is a choice without live AI too. */
export const MORE: Record<string, string[][]> = {
  "Introduce my service": [
    [`An idea for ${CO}`, `I have an idea on how ${CO} could reach more clients by email, without new tools to learn.`, "Shall I send it over?"],
    ["Can I help with your campaigns?", "Most teams spend hours on emails that could be ready in minutes. That is the part I take over.", "Who is the best person to talk to about this?"],
  ],
  "Invite to an event": [
    [`${FN}, save a seat for Thursday`, "Next Thursday we are running a 40-minute online session with plenty of time for questions.", "Shall I save you a seat?"],
    ["Join us next Thursday", `We are bringing a few teams together online next Thursday, and ${CO} would fit in well.`, "Can you make it?"],
  ],
  "Remind about payment": [
    ["A quick note about the invoice", "It looks like our last invoice is still waiting. If it is already paid, please ignore this email.", "Is there anything you need from me to close it?"],
    ["Your invoice is still open", `I am checking on the open invoice for ${CO}.`, "Can you confirm the payment date?"],
  ],
  "Share news": [
    [`News that may help ${CO}`, `We have just launched something new, and I thought of ${CO} first.`, "Do you want a short summary?"],
    ["What we have been working on", "Over the last months we have built something new, and it is finally ready.", "Shall I show you in ten minutes?"],
  ],
}
export const TONES = ["Friendly", "Formal", "Concise"]

export const draft = (goal: string, tone: string, n = 0) => {
  const g = [GOALS[goal], ...MORE[goal]][n]
  const hi = tone === "Formal" ? `Dear ${FN},` : `Hi ${FN},`
  const open = tone === "Friendly" ? "I hope your week is going well. " : tone === "Formal" ? "I hope this message finds you well. " : ""
  const by = tone === "Friendly" ? "Have a great day,<br>Alex" : tone === "Formal" ? "Kind regards,<br>Alex Morgan" : "Alex"
  return { subject: g[0], ps: [hi, open + g[1], g[2], by] }
}

type Line = (c: Contact) => string
export const LINES: Record<string, Record<string, Line>> = {
  "Opening line": {
    Friendly: (c) => `I remembered you were interested in ${c.Interest}, and thought of ${c.Company} straight away.`,
    Formal: (c) => `I am writing regarding ${c.Company} and your interest in ${c.Interest}.`,
    Concise: (c) => `This is about ${c.Interest} for ${c.Company}.`,
  },
  Compliment: {
    Friendly: (c) => `I love that ${c.Company} is taking on ${c.Interest} this year.`,
    Formal: (c) => `It is impressive that ${c.Company} is investing in ${c.Interest}.`,
    Concise: (c) => `Great to see ${c.Company} working on ${c.Interest}.`,
  },
  "Reason to write": {
    Friendly: (c) => `I think I can make ${c.Interest} a lot easier for you and the team at ${c.Company}.`,
    Formal: (c) => `I would be glad to support ${c.Company} with ${c.Interest}.`,
    Concise: (c) => `I can help ${c.Company} with ${c.Interest}.`,
  },
  Question: {
    Friendly: (c) => `How is ${c.Interest} going at ${c.Company}?`,
    Formal: (c) => `May I ask how ${c.Company} is approaching ${c.Interest}?`,
    Concise: (c) => `Is ${c.Interest} still a priority for ${c.Company}?`,
  },
}

// Ready requests for the AI field. `kind` picks the example text when live AI is not available.
export const ASKS: { kind: string; label: string; text: string }[] = [
  { kind: "Opening line", label: "Mention their interest", text: "Mention {Interest} and why I thought of {Company}" },
  { kind: "Compliment", label: "Give a compliment", text: "A short compliment about what {Company} is working on" },
  { kind: "Reason to write", label: "Say how I can help", text: "One sentence on how I can help {Company} with {Interest}" },
]
export const kindOf = (ask: string) =>
  /complim|prais|admir|impress|congrat/i.test(ask) ? "Compliment" : /help|offer|reason|useful|benefit/i.test(ask) ? "Reason to write" : /question|\bask\b/i.test(ask) ? "Question" : "Opening line"

export const FIELDS: [string, string][] = [
  ["First name", "For the greeting and the subject"],
  ["Last name", "For formal emails"],
  ["Company", "For the subject and the first line"],
  ["CC", "Gets a copy, everyone can see it"],
  ["BCC", "Gets a hidden copy"],
  ["Attachment", "Google Drive links, attached for each person. Separate several links with commas"],
]
export const guess = (cols: string[]): Record<string, string> => {
  const f = (re: RegExp) => cols.find((c) => re.test(c)) || ""
  return { Email: f(/e-?mail/i), "First name": f(/first|^name$/i), "Last name": f(/last|surname/i), Company: f(/company|organi[sz]ation/i), CC: f(/^cc$/i), BCC: f(/^bcc$/i), Attachment: f(/attach|file/i) }
}

export const okMail = (m: string) => /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i.test(m || "")
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
export const fmt = (x: number) => x.toLocaleString("en-US")
export const plural = (k: number, one: string, many: string) => `${fmt(k)} ${k === 1 ? one : many}`

export const parseCsv = (t: string) => {
  const head = t.split("\n")[0]
  const d = (head.match(/;/g) || []).length > (head.match(/,/g) || []).length ? ";" : ","
  const rows: string[][] = []
  let r: string[] = []
  let c = ""
  let q = false
  for (let i = 0; i < t.length; i++) {
    const h = t[i]
    if (q) {
      if (h !== '"') c += h
      else if (t[i + 1] === '"') {
        c += '"'
        i++
      } else q = false
    } else if (h === '"') q = true
    else if (h === d) {
      r.push(c)
      c = ""
    } else if (h === "\n") {
      r.push(c)
      rows.push(r)
      r = []
      c = ""
    } else if (h !== "\r") c += h
  }
  if (c || r.length) {
    r.push(c)
    rows.push(r)
  }
  return rows.filter((x) => x.some((y) => y.trim()))
}
